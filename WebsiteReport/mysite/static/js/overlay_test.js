let currentEditId = null;
        
        function closeOverlay() {
            document.getElementById('editOverlay').style.display = 'none';
            document.getElementById('ajaxFormContainer').style.display = 'none';
            document.getElementById('loadingIndicator').style.display = 'none';
            
            // Clear URL parameters
            if (window.location.search.includes('edit=')) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
            
            // Clear errors
            clearErrors();
            currentEditId = null;
        }
        
        function showOverlay() {
            document.getElementById('editOverlay').style.display = 'block';
        }
        
        function clearErrors() {
            document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
            document.querySelectorAll('.form-control').forEach(el => el.classList.remove('is-invalid'));
        }
        
        function showLoading() {
            document.getElementById('loadingIndicator').style.display = 'block';
        }
        
        function hideLoading() {
            document.getElementById('loadingIndicator').style.display = 'none';
        }
        
        // Close overlay when clicking outside
        window.onclick = function(event) {
            const overlay = document.getElementById('editOverlay');
            if (event.target === overlay) {
                closeOverlay();
            }
        }
        
        // Handle ESC key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') {
                closeOverlay();
            }
        });