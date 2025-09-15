// Xử lý chuyển đổi giữa các giao diện
        document.getElementById('btn-option1').addEventListener('click', function() {
            showPanel('panel-option1');
            setActiveButton('btn-option1');
            document.getElementById('option-select').value = 'option1';
        });

        document.getElementById('btn-option2').addEventListener('click', function() {
            showPanel('panel-option2');
            setActiveButton('btn-option2');
            document.getElementById('option-select').value = 'option2';
        });

        // Xử lý dropdown select
        document.getElementById('option-select').addEventListener('change', function() {
            console.log("process")
            const value = this.value;
            if (value === 'option1') {
                showPanel('panel-option1');
                setActiveButton('btn-option1');
            } else if (value === 'option2') {
                showPanel('panel-option2');
                setActiveButton('btn-option2');
            } else {
                hideAllPanels();
                removeActiveButtons();
            }
        });

        function showPanel(panelId) {
            hideAllPanels();
            document.getElementById(panelId).classList.add('active');
        }

        function hideAllPanels() {
            document.querySelectorAll('.interface-panel').forEach(panel => {
                panel.classList.remove('active');
            });
        }

        function setActiveButton(buttonId) {
            removeActiveButtons();
            document.getElementById(buttonId).classList.add('active');
        }

        function removeActiveButtons() {
            document.querySelectorAll('.option-btn').forEach(btn => {
                btn.classList.remove('active');
            });
        }

        // Xử lý tree toggle
        function toggleTree(element) {
            const treeNode = element.closest('.tree-node');
            const treeItem = treeNode.parentNode;
            const children = treeItem.querySelector('.tree-children');
            const icon = element.querySelector('.expand-icon');
            
            if (children) {
                children.classList.toggle('expanded');
                icon.classList.toggle('expanded');
            }
        }

        // Xử lý checkbox parent (có thể chọn nhiều phòng ban)
        function handleParentCheck(checkbox) {
            const childCheckboxes = checkbox.closest('.tree-item').querySelectorAll('.child-checkbox');
            childCheckboxes.forEach(child => {
                child.checked = checkbox.checked;
            });
            updateSelectionSummary();
        }

        // Xử lý checkbox child (phòng ban)
        function handleChildCheck(checkbox) {
            const parentCheckbox = checkbox.closest('.tree-list').querySelector('.parent-checkbox');
            const childCheckboxes = parentCheckbox.closest('.tree-item').querySelectorAll('.child-checkbox');
            
            // Kiểm tra xem có child nào được chọn không
            const checkedChildren = Array.from(childCheckboxes).filter(cb => cb.checked);
            
            if (checkedChildren.length === 0) {
                parentCheckbox.checked = false;
                parentCheckbox.indeterminate = false;
            } else if (checkedChildren.length === childCheckboxes.length) {
                parentCheckbox.checked = true;
                parentCheckbox.indeterminate = false;
            } else {
                parentCheckbox.checked = false;
                parentCheckbox.indeterminate = true;
            }
            
            updateSelectionSummary();
        }

        // Cập nhật tóm tắt lựa chọn
        function updateSelectionSummary() {
            const selectedItems = document.getElementById('selected-items');
            let summary = '';
            
            // Lấy các phòng ban được chọn
            const selectedDepts = document.querySelectorAll('.child-checkbox:checked');
            if (selectedDepts.length > 0) {
                summary += '<div><strong>Phòng ban đã chọn:</strong><br>';
                selectedDepts.forEach(dept => {
                    const label = dept.closest('.tree-node').querySelector('.tree-label').childNodes[0].textContent.trim();
                    summary += `<span class="selected-item">${label}</span>`;
                });
                summary += '</div>';
            }
            
            // Lấy các team được chọn (radio buttons)
            const selectedTeams = document.querySelectorAll('.tree-radio:checked');
            if (selectedTeams.length > 0) {
                summary += '<div style="margin-top: 10px;"><strong>Team đã chọn:</strong><br>';
                selectedTeams.forEach(team => {
                    const label = team.closest('.tree-node').querySelector('.tree-label').childNodes[0].textContent.trim();
                    summary += `<span class="selected-item">${label}</span>`;
                });
                summary += '</div>';
            }
            
            if (summary === '') {
                selectedItems.innerHTML = '<p class="no-selection">Chưa có mục nào được chọn</p>';
            } else {
                selectedItems.innerHTML = summary;
            }
        }

        // Mở rộng tất cả
        function expandAll() {
            document.querySelectorAll('.tree-children').forEach(children => {
                children.classList.add('expanded');
            });
            document.querySelectorAll('.expand-icon').forEach(icon => {
                icon.classList.add('expanded');
            });
        }

        // Thu gọn tất cả
        function collapseAll() {
            document.querySelectorAll('.tree-children').forEach(children => {
                children.classList.remove('expanded');
            });
            document.querySelectorAll('.expand-icon').forEach(icon => {
                icon.classList.remove('expanded');
            });
        }

        // Xóa tất cả lựa chọn
        function clearAllSelections() {
            document.querySelectorAll('.tree-checkbox, .tree-radio').forEach(input => {
                input.checked = false;
                input.indeterminate = false;
            });
            updateSelectionSummary();
        }

        // Lắng nghe sự kiện thay đổi của radio buttons
        document.querySelectorAll('.tree-radio').forEach(radio => {
            radio.addEventListener('change', updateSelectionSummary);
        });

        // // Tương tác với input
        // document.getElementById('info-display').addEventListener('input', function() {
        //     console.log('Thông tin đã thay đổi:', this.value);
        // });

        // document.getElementById('job-position').addEventListener('input', function() {
        //     console.log('Vị trí công việc đã thay đổi:', this.value);
        // });