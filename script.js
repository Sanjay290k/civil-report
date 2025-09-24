// Smooth scrolling function
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Add scroll effect for navigation
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('.section');
    const scrollPosition = window.scrollY + window.innerHeight / 2;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            // Add active class or any other effects you want
            section.style.transform = 'scale(1.02)';
            setTimeout(() => {
                section.style.transform = 'scale(1)';
            }, 200);
        }
    });
});

// Form submission handler
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your message! We will get back to you soon.');
            contactForm.reset();
        });
    }

    // Booking service buttons handler
    const bookNowButtons = document.querySelectorAll('.book-now-btn');
    bookNowButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const serviceCard = this.closest('.service-card');
            const serviceName = serviceCard.querySelector('h3').textContent;

            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);

            // Show booking alert
            alert(`Booking ${serviceName} service! This would normally redirect to the booking page.`);
        });
    });

    // Add parallax effect to booking services section
    window.addEventListener('scroll', function() {
        const bookingSection = document.getElementById('booking-services');
        if (bookingSection) {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            bookingSection.style.backgroundPosition = `center ${rate}px`;
        }
    });
});
