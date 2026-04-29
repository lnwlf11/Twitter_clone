// Twitter Clone Frontend JavaScript

// Character counter for tweet textarea
function setupCharacterCounter() {
    const tweetTextarea = document.querySelector('textarea[name="content"]');
    if (tweetTextarea) {
        tweetTextarea.addEventListener('input', function() {
            const charCount = this.value.length;
            const maxLength = 280;
            const remaining = maxLength - charCount;
            
            // Update character counter if it exists
            let counter = document.querySelector('.char-counter');
            if (!counter) {
                counter = document.createElement('div');
                counter.className = 'char-counter text-muted small mt-2';
                this.parentNode.appendChild(counter);
            }
            
            counter.textContent = `${remaining} characters remaining`;
            counter.style.color = remaining < 20 ? '#e0245e' : '#657786';
        });
    }
}

// Image preview for file uploads
function setupImagePreview() {
    const imageInputs = document.querySelectorAll('input[type="file"][accept="image/*"]');
    
    imageInputs.forEach(input => {
        input.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    // Remove existing preview if any
                    const existingPreview = input.parentNode.querySelector('.image-preview');
                    if (existingPreview) {
                        existingPreview.remove();
                    }
                    
                    // Create preview
                    const preview = document.createElement('div');
                    preview.className = 'image-preview mt-3';
                    preview.innerHTML = `
                        <img src="${e.target.result}" class="img-thumbnail" style="max-width: 200px; max-height: 200px;">
                        <button type="button" class="btn btn-sm btn-danger ms-2" onclick="removeImagePreview(this)">Remove</button>
                    `;
                    input.parentNode.appendChild(preview);
                };
                reader.readAsDataURL(file);
            }
        });
    });
}

// Remove image preview
function removeImagePreview(button) {
    const preview = button.closest('.image-preview');
    const fileInput = preview.parentNode.querySelector('input[type="file"]');
    fileInput.value = '';
    preview.remove();
}

// Auto-refresh feed
function setupAutoRefresh() {
    if (document.querySelector('.feed-container')) {
        setInterval(() => {
            // Check if user is active on page
            if (!document.hidden) {
                refreshFeed();
            }
        }, 30000); // Refresh every 30 seconds
    }
}

// Refresh feed with new tweets
function refreshFeed() {
    // This would typically make an AJAX call to get new tweets
    // For now, we'll just show a notification
    console.log('Checking for new tweets...');
}

// Like button animation
function setupLikeButtons() {
    const likeButtons = document.querySelectorAll('.like-btn');
    likeButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const isLiked = this.classList.contains('liked');
            const likeCount = this.querySelector('.like-count');
            const currentCount = parseInt(likeCount.textContent);
            
            if (isLiked) {
                this.classList.remove('liked', 'btn-danger');
                this.classList.add('btn-outline-danger');
                this.innerHTML = `<i class="far fa-heart"></i> <span class="like-count">${currentCount - 1}</span>`;
            } else {
                this.classList.add('liked', 'btn-danger');
                this.classList.remove('btn-outline-danger');
                this.innerHTML = `<i class="fas fa-heart"></i> <span class="like-count">${currentCount + 1}</span>`;
                
                // Add animation
                this.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 200);
            }
            
            // Submit the form
            this.closest('form').submit();
        });
    });
}

// Follow button functionality
function setupFollowButtons() {
    const followButtons = document.querySelectorAll('.follow-btn');
    followButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const isFollowing = this.classList.contains('following');
            
            if (isFollowing) {
                this.classList.remove('following', 'btn-secondary');
                this.classList.add('btn-primary');
                this.textContent = 'Follow';
            } else {
                this.classList.add('following', 'btn-secondary');
                this.classList.remove('btn-primary');
                this.textContent = 'Unfollow';
            }
            
            // Submit the form
            this.closest('form').submit();
        });
    });
}

// Search functionality
function setupSearch() {
    const searchInputs = document.querySelectorAll('.search-input');
    searchInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    const form = this.closest('form');
                    if (form) {
                        form.submit();
                    }
                }
            }
        });
    });
}

// Form validation
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = form.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('is-invalid');
                    
                    // Remove invalid class on input
                    field.addEventListener('input', function() {
                        this.classList.remove('is-invalid');
                    }, { once: true });
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showAlert('Please fill in all required fields', 'danger');
            }
        });
    });
}

// Show alert message
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show alert-custom`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Insert at the top of the container
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(alertDiv, container.firstChild);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
}

// Smooth scroll for anchor links
function setupSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setupCharacterCounter();
    setupImagePreview();
    setupAutoRefresh();
    setupLikeButtons();
    setupFollowButtons();
    setupSearch();
    setupFormValidation();
    setupSmoothScroll();
    
    // Add loading state to forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function() {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Loading...';
            }
        });
    });
});

// Utility functions
function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export functions for global access
window.removeImagePreview = removeImagePreview;
window.showAlert = showAlert;
window.formatTimeAgo = formatTimeAgo;
window.escapeHtml = escapeHtml;
