import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { GoogleMap, Marker, InfoWindow, useLoadScript, MarkerClusterer } from "@react-google-maps/api";
import { Issue, User } from "../types";
import { Geolocation } from "@capacitor/geolocation";

// Tailwind CSS assumed in the project
// Dependencies: @react-google-maps/api, socket.io-client, date-fns (optional)

/*
USAGE
- Place your Google Maps API key in an environment variable: REACT_APP_GOOGLE_MAPS_API_KEY
- Backend endpoints expected:
  GET  /api/issues             -> returns [{ id, title, description, location: {lat,lng,address}, assignedDepartment, status, resolvingDate, createdAt, images[] , citizenId }]
  PATCH /api/issues/:id/status -> update status/resolvingDate (used when admin clicks Status Update)
- Real-time (optional): Socket.IO namespace emits 'issue.created' and 'issue.updated' with issue payloads; connect to default host.
- This component shows markers clustered by location, color-coded by status and department filterable via UI.
- Make sure your app provides `user` context if you want admin-only controls to appear. For demo, `isAdmin` and `adminDepartments` are local state.

Notes:
- This file is intentionally self-contained for a single-file preview. In production, split components, styles, and hooks across files.
*/

const mapContainerStyle = { width: "100%", height: "70vh" };
const centerDefault = { lat: 12.9716, lng: 77.5946 }; // Default center (Bengaluru) — replace as needed

const libraries: ("places")[] = ["places"];

const STATUS_COLORS: Record<string, string> = {
  // Red = New, Orange = In Progress, Green = Resolved
  "submitted": "#EF4444", // red
  "in-progress": "#F59E0B", // orange/amber
  "resolved": "#10B981", // green
  "archived": "#6B7280" // gray
};

const DEPARTMENTS = [
  "Public works",
  "Sanitation",
  "Traffic and transportation",
  "Parks and recreation",
  "Utilities",
  "Building and safety"
];

interface IssueMapProps {
  backendUrl?: string;
  socketUrl?: string;
  user?: User | null;
}

export default function IssueMap({ backendUrl = "", socketUrl = "", user = null }: IssueMapProps) {
  // user = { id, roles: ['admin'], departments: ['Sanitation'] } — optional
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "",
    libraries
  });

  const [issues, setIssues] = useState<Issue[]>([]);
  const [selected, setSelected] = useState<Issue | null>(null);
  const [filters, setFilters] = useState({ department: "All", search: "", statuses: { submitted: true, "in-progress": true, resolved: true } });
  const [center, setCenter] = useState(centerDefault);
  const zoom = 12;
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const watchIdRef = useRef<string | null>(null);

  // Admin demo flags (in real app use auth context)
  const isAdmin = user && user.role === "admin";
  const adminDepartments = user?.departmentId ? [user.departmentId] : [];

  useEffect(() => {
    fetchIssues();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!socketUrl) return;
    // dynamic import to avoid bundling socket when not needed
    import("socket.io-client").then(({ io }) => {
      const s = io(socketUrl, { transports: ["websocket"] });
      s.on("connect", () => console.log("socket connected"));
      s.on("issue.created", (issue) => {
        setIssues(prev => [issue, ...prev]);
      });
      s.on("issue.updated", (updated) => {
        setIssues(prev => prev.map(i => i.id === updated.id ? updated : i));
        if (selected && selected.id === updated.id) setSelected(updated);
      });
      return () => s.disconnect();
    });
  }, [socketUrl, selected]);

  // Local event bridge for prototypes without backend sockets
  useEffect(() => {
    function onIssueCreated(ev: Event) {
      const detail = (ev as CustomEvent<any>).detail;
      if (detail) setIssues(prev => [detail, ...prev]);
    }
    function onIssueUpdated(ev: Event) {
      const updated = (ev as CustomEvent<any>).detail;
      if (!updated) return;
      setIssues(prev => prev.map(i => i.id === updated.id ? updated : i));
      if (selected && selected.id === updated.id) setSelected(updated);
    }
    window.addEventListener('issue.created', onIssueCreated as EventListener);
    window.addEventListener('issue.updated', onIssueUpdated as EventListener);
    return () => {
      window.removeEventListener('issue.created', onIssueCreated as EventListener);
      window.removeEventListener('issue.updated', onIssueUpdated as EventListener);
    };
  }, [selected]);

  async function fetchIssues() {
    try {
      const res = await fetch(`${backendUrl || ""}/api/issues`);
      if (!res.ok) throw new Error("Failed to fetch issues");
      const data = await res.json();
      setIssues(data);
      if (data.length) setCenter({ lat: data[0].location.lat, lng: data[0].location.lng });
    } catch (err) {
      console.error(err);
    }
  }

  // Permission request and live location tracking using Capacitor Geolocation (Fused Location Provider)
  useEffect(() => {
    let cancelled = false;

    async function startLocationUpdates() {
      try {
        await Geolocation.requestPermissions({ permissions: ["location", "coarseLocation", "background"] as any });

        // Initial fetch with retry if null
        for (let attempt = 0; attempt < 5 && !cancelled; attempt++) {
          const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
          const coords = pos?.coords;
          if (coords && typeof coords.latitude === "number" && typeof coords.longitude === "number") {
            const next = { lat: coords.latitude, lng: coords.longitude };
            setUserLocation(next);
            // Set map center on first valid location if no issues present
            setCenter(prev => prev || next);
            break;
          }
          await new Promise(r => setTimeout(r, 1500));
        }

        // Continuous updates
        watchIdRef.current = await Geolocation.watchPosition({
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }, (pos, err) => {
          if (cancelled) return;
          if (err) {
            console.warn("Geolocation watch error", err);
            return;
          }
          const coords = pos?.coords;
          if (coords && typeof coords.latitude === "number" && typeof coords.longitude === "number") {
            setUserLocation({ lat: coords.latitude, lng: coords.longitude });
          }
        });
      } catch (e) {
        console.warn("Geolocation init failed", e);
      }
    }

    startLocationUpdates();
    return () => {
      cancelled = true;
      if (watchIdRef.current) {
        Geolocation.clearWatch({ id: watchIdRef.current }).catch(() => {});
        watchIdRef.current = null;
      }
    };
  }, []);

  function isWithinLastNDays(dateStr: string | undefined, days: number): boolean {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    return diff <= days * 24 * 60 * 60 * 1000;
  }

  const filtered = useMemo(() => {
    return issues.filter(issue => {
      if (filters.department !== "All" && issue.assignedDepartment !== filters.department) return false;
      if (!filters.statuses[issue.status as keyof typeof filters.statuses]) return false;

      // Retention rule: resolved issues remain visible for 7 days after resolution
      if (issue.status === "resolved" && !isWithinLastNDays(issue.resolvingDate, 7)) return false;

      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!(`${issue.title} ${issue.description} ${issue.assignedDepartment}`.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [issues, filters]);

  const onMapClick = useCallback(() => {
    // optional: create quick-report at clicked position
  }, []);

  const handleStatusUpdate = async (issueId: number, payload: { status: string; resolvingDate?: string }) => {
    // payload: { status, resolvingDate, comment }
    try {
      const res = await fetch(`${backendUrl || ""}/api/issues/${issueId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Update failed");
      const updated = await res.json();
      setIssues(prev => prev.map(i => i.id === updated.id ? updated : i));
      if (selected && selected.id === updated.id) setSelected(updated);
    } catch (err: any) {
      alert(err.message || "Failed to update status");
    }
  };

  if (loadError) return <div className="p-4">Map failed to load</div>;
  if (!isLoaded) return <div className="p-4">Loading map...</div>;

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Issue Map</h2>
          <p className="text-sm text-gray-500">Interactive map of reported civic issues</p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <select className="p-2 border rounded" value={filters.department} onChange={e => setFilters(f => ({...f, department: e.target.value}))}>
            <option>All</option>
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </select>

          <div className="flex items-center gap-3 text-sm">
            <label className="inline-flex items-center gap-1">
              <input type="checkbox" checked={filters.statuses.submitted} onChange={e => setFilters(f => ({...f, statuses: { ...f.statuses, submitted: e.target.checked }}))} />
              <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full" style={{ background: STATUS_COLORS["submitted"] }}></span>New</span>
            </label>
            <label className="inline-flex items-center gap-1">
              <input type="checkbox" checked={filters.statuses["in-progress"]} onChange={e => setFilters(f => ({...f, statuses: { ...f.statuses, ["in-progress"]: e.target.checked }}))} />
              <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full" style={{ background: STATUS_COLORS["in-progress"] }}></span>In Progress</span>
            </label>
            <label className="inline-flex items-center gap-1">
              <input type="checkbox" checked={filters.statuses.resolved} onChange={e => setFilters(f => ({...f, statuses: { ...f.statuses, resolved: e.target.checked }}))} />
              <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full" style={{ background: STATUS_COLORS["resolved"] }}></span>Resolved (last 7 days)</span>
            </label>
          </div>

          <input className="p-2 border rounded" placeholder="Search title/desc/department" value={filters.search} onChange={e => setFilters(f => ({...f, search: e.target.value}))} />
          <button className="p-2 border rounded" onClick={() => { setFilters({ department: "All", search: "", statuses: { submitted: true, "in-progress": true, resolved: true } }); }}>Reset</button>
        </div>
      </div>

      <div className="shadow rounded">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          zoom={zoom}
          center={center}
          onClick={onMapClick}
          onZoomChanged={() => { /* optional */ }}
          options={{ fullscreenControl: true, streetViewControl: true, mapTypeControl: false, gestureHandling: "greedy" }}
        >
          <MarkerClusterer>
            {(clusterer) => (
              <>
                {userLocation && (
                  <Marker
                    position={userLocation}
                    icon={{
                      path: google.maps.SymbolPath.CIRCLE,
                      scale: 6,
                      fillColor: "#2563EB",
                      fillOpacity: 1,
                      strokeWeight: 2,
                      strokeColor: "#ffffff"
                    }}
                    title="You are here"
                  />
                )}
                {filtered.map(issue => (
                  <Marker
                    key={issue.id}
                    position={{ lat: issue.location.lat, lng: issue.location.lng }}
                    clusterer={clusterer}
                    onClick={() => setSelected(issue)}
                    icon={{
                      path: google.maps.SymbolPath.CIRCLE,
                      // Unresolved issues appear slightly larger to stand out
                      scale: issue.status === "submitted" || issue.status === "in-progress" ? 10 : 8,
                      fillColor: STATUS_COLORS[issue.status] || "#374151",
                      fillOpacity: 1,
                      strokeWeight: 1,
                      strokeColor: "#ffffff"
                    }}
                    // Gentle attention for unresolved items
                    animation={issue.status === "submitted" || issue.status === "in-progress" ? google.maps.Animation.DROP : undefined}
                    title={`${issue.title} — ${issue.assignedDepartment}`}
                  />
                ))}
              </>
            )}
          </MarkerClusterer>

          {selected && (
            <InfoWindow
              position={{ lat: selected.location.lat, lng: selected.location.lng }}
              onCloseClick={() => setSelected(null)}
            >
              <div className="max-w-xs">
                <h3 className="font-semibold">{selected.title}</h3>
                <p className="text-sm text-gray-600">{selected.description}</p>
                <p className="text-sm mt-1"><strong>Department:</strong> {selected.assignedDepartment}</p>
                <p className="text-sm"><strong>Status:</strong> {selected.status}</p>
                <p className="text-sm"><strong>Reported:</strong> {selected.submittedAt ? new Date(selected.submittedAt).toLocaleString() : "—"}</p>
                {selected.citizenId && <p className="text-sm"><strong>Reporter:</strong> {selected.citizenId}</p>}
                {selected.resolvingDate && <p className="text-sm"><strong>Resolved:</strong> {new Date(selected.resolvingDate).toLocaleString()}</p>}
                {selected.images && selected.images.length > 0 && (
                  <div className="mt-2">
                    <img src={selected.images[0]} alt={selected.title} className="w-full h-28 object-cover rounded" />
                  </div>
                )}

                <div className="mt-2 flex gap-2">
                  <a className="text-sm underline" href={`#/issues/${selected.id}`} onClick={() => {/* navigate to issue page */}}>Open details</a>

                  {/* Show Status Update only to admins of that department */}
          {isAdmin && selected.assignedDepartment && adminDepartments.includes(selected.assignedDepartment) && (
                    <StatusUpdateInline issue={selected} onUpdated={handleStatusUpdate} />
                  )}
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>

      <div className="mt-2 text-sm text-gray-500">Showing {filtered.length} of {issues.length} issues</div>

      {/* Optional synced sidebar list */}
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="border rounded p-3">
          <div className="font-medium mb-2">Issues (synced with map)</div>
          <div className="max-h-72 overflow-auto divide-y">
            {[...filtered]
              .sort((a, b) => (a.status === b.status ? (new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime()) : a.status.localeCompare(b.status)))
              .map(i => (
                <button key={i.id} className="w-full text-left py-2 hover:bg-gray-50" onClick={() => setSelected(i)}>
                  <div className="flex items-start gap-2">
                    <span className="mt-1 inline-block w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[i.status] }}></span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{i.title}</div>
                      <div className="text-xs text-gray-600 truncate">{i.description}</div>
                      <div className="text-xs text-gray-500">{i.status} • {i.assignedDepartment || "—"}</div>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}


/* Inline small status update form used inside InfoWindow - keep tiny for UX */
interface StatusUpdateInlineProps {
  issue: Issue;
  onUpdated: (issueId: number, payload: { status: string; resolvingDate?: string }) => Promise<void>;
}

function StatusUpdateInline({ issue, onUpdated }: StatusUpdateInlineProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"submitted" | "in-progress" | "resolved" | "archived">(issue.status || "submitted");
  const [resolvingDate, setResolvingDate] = useState<string>(issue.resolvingDate || "");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: { status: string; resolvingDate?: string } = { status };
      if (resolvingDate && resolvingDate.trim()) {
        payload.resolvingDate = resolvingDate as string;
      }
      await onUpdated(issue.id, payload);
      setOpen(false);
      alert("Status updated");
    } catch (err: any) {
      alert(err.message || "Failed to update");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {!open ? (
        <button className="px-2 py-1 bg-blue-600 text-white rounded text-sm" onClick={() => setOpen(true)}>Status Update</button>
      ) : (
        <form className="space-y-2 mt-2" onSubmit={submit}>
          <div>
            <select className="p-1 border rounded text-sm" value={status} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value as "submitted" | "in-progress" | "resolved" | "archived")}>
              <option value="submitted">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="archived">On Hold</option>
            </select>
          </div>
          <div>
            <input type="date" className="p-1 border rounded text-sm" value={resolvingDate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResolvingDate(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button className="px-2 py-1 bg-green-600 text-white rounded text-sm" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
            <button className="px-2 py-1 border rounded text-sm" type="button" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
