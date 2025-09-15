 // Toggle tree nodes
        document.querySelectorAll('[data-toggle]').forEach(toggle => {
            toggle.addEventListener('click', function(e) {
                if (e.target.type === 'checkbox') return;
                
                const targetId = this.dataset.toggle + '-children';
                const children = document.getElementById(targetId);
                
                if (children) {
                    children.classList.toggle('expanded');
                    this.classList.toggle('expanded');
                }
            });
        });

        // Handle checkbox logic
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                if (this.dataset.parent === 'true') {
                    // Parent checkbox - toggle all children
                    const parentId = this.id;
                    const children = document.querySelectorAll(`[data-parent="${parentId}"]`);
                    children.forEach(child => {
                        child.checked = this.checked;
                        child.classList.remove('indeterminate');
                    });
                } else {
                    // Child checkbox - update parent state
                    const parentId = this.dataset.parent;
                    const parent = document.getElementById(parentId);
                    const siblings = document.querySelectorAll(`[data-parent="${parentId}"]`);
                    
                    if (parent) {
                        
                        const checkedSiblings = Array.from(siblings).filter(s => s.checked);
                        
                        if (checkedSiblings.length === 0) {
                            parent.checked = false;
                            parent.classList.remove('indeterminate');
                        } else if (checkedSiblings.length === siblings.length) {
                            parent.checked = true;
                            parent.classList.remove('indeterminate');
                        } else {
                            parent.checked = true;
                            parent.classList.remove('indeterminate');
                        }
                        
                        // Update grandparent if exists
                        updateGrandParent(parent);
                    }
                }
            });
        });

        function updateGrandParent(element) {
            if (element.dataset.parent && element.dataset.parent !== 'true') {
                const grandParentId = element.dataset.parent;
                const grandParent = document.getElementById(grandParentId);
                const uncles = document.querySelectorAll(`[data-parent="${grandParentId}"]`);
                
                if (grandParent) {
                    const checkedUncles = Array.from(uncles).filter(u => u.checked || u.classList.contains('indeterminate'));
                    
                    if (checkedUncles.length === 0) {
                        grandParent.checked = false;
                        grandParent.classList.remove('indeterminate');
                    } else if (checkedUncles.every(u => u.checked) && checkedUncles.length === uncles.length) {
                        grandParent.checked = true;
                        grandParent.classList.remove('indeterminate');
                    } else {
                        grandParent.checked = false;
                        grandParent.classList.add('indeterminate');
                    }
                }
            }
        }

        function selectAll() {
            document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.checked = true;
                cb.classList.remove('indeterminate');
            });
        }

        function clearAll() {
            document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.checked = false;
                cb.classList.remove('indeterminate');
            });
        }
        // Auto expand first level on load
        document.addEventListener('DOMContentLoaded', function() {
            document.querySelectorAll('.tree > .tree-item .tree-content[data-toggle]').forEach(item => {
                const targetId = item.dataset.toggle + '-children';
                
                const children = document.getElementById(targetId);
                if (children) {
                    children.classList.add('expanded');
                    item.classList.add('expanded');
                }
            });
        })