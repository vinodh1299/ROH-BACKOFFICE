// Initialize DataTables
$(document).ready(function() {
    $('table').DataTable();
});

// Image preview for file inputs
function readURL(input, previewId) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            $(previewId).attr('src', e.target.result);
            $(previewId).show();
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

// Handle file input changes
$(document).on('change', '.file-input', function() {
    const previewId = '#' + $(this).data('preview');
    readURL(this, previewId);
});

// Confirm before delete
$(document).on('click', '.delete-btn', function(e) {
    if (!confirm('Are you sure you want to delete this item?')) {
        e.preventDefault();
    }
});