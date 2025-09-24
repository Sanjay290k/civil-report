import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { Upload, Search, Trash2, Eye } from 'lucide-react';

interface Report {
  id: number;
  hash: string;
  issueId: string;
  filename: string;
}

export function ImageUploadManager() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [issueId, setIssueId] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Fetch reports on load
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch("http://localhost:5000/reports");
      const data = await res.json();
      setReports(data);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to fetch reports');
    }
  };

  // Hash generator
  const generateHash = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b: number) => b.toString(16).padStart(2, "0")).join("");
  };

  // Handle upload
  const handleUpload = async () => {
    if (!file || !issueId) {
      toast.error("Please select an image and enter Issue ID.");
      return;
    }

    setIsUploading(true);
    try {
      const hash = await generateHash(file);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("hash", hash);
      formData.append("issueId", issueId);

      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      setMessage(data.message);

      if (data.message.includes("✅")) {
        toast.success("Image uploaded successfully!");
        setFile(null);
        setPreview("");
        setIssueId("");
        fetchReports(); // Refresh report list
      } else {
        toast.error("Upload failed: " + data.message);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setMessage("");
    }
  };

  // Handle delete (admin)
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    try {
      const res = await fetch(`http://localhost:5000/reports/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();
      setMessage(data.message);

      if (data.message.includes("deleted")) {
        toast.success("Report deleted successfully!");
        fetchReports(); // Refresh after delete
      } else {
        toast.error("Delete failed: " + data.message);
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error("Delete failed. Please try again.");
    }
  };

  // Filter reports
  const filteredReports = reports.filter(
    (r: Report) =>
      r.issueId.toLowerCase().includes(search.toLowerCase()) ||
      r.hash.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Image for Civic Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="issueId">Report/Issue ID</Label>
            <Input
              id="issueId"
              type="text"
              placeholder="Enter Report/Issue ID"
              value={issueId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIssueId(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="imageFile">Select Image</Label>
            <Input
              id="imageFile"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="cursor-pointer"
            />
          </div>

          {preview && (
            <div className="space-y-2">
              <Label>Preview:</Label>
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-w-md h-48 object-cover rounded-lg border"
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={!file || !issueId || isUploading}
            className="w-full"
          >
            {isUploading ? "Uploading..." : "Upload Image"}
          </Button>

          {message && (
            <div className={`p-3 rounded-lg ${
              message.includes("✅")
                ? "bg-green-50 text-green-800 border border-green-200"
                : message.includes("❌")
                ? "bg-red-50 text-red-800 border border-red-200"
                : "bg-blue-50 text-blue-800 border border-blue-200"
            }`}>
              {message}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reports Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Existing Reports ({filteredReports.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="search">Search Reports</Label>
            <Input
              id="search"
              type="text"
              placeholder="Search by Issue ID or Hash"
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            />
          </div>

          {filteredReports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {search ? "No reports match your search." : "No reports found."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReports.map((report: Report) => (
                <Card key={report.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Badge variant="outline" className="mb-2">
                          Report ID: {report.issueId}
                        </Badge>
                        <p className="text-xs text-gray-500 break-all font-mono">
                          Hash: {report.hash}
                        </p>
                      </div>

                      <div className="relative">
                        <img
                          src={`http://localhost:5000/uploads/${report.filename}`}
                          alt="report"
                          className="w-full h-32 object-cover rounded"
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`http://localhost:5000/uploads/${report.filename}`, '_blank')}
                          className="flex-1"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(report.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
