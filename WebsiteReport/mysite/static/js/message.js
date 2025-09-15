// $('#workForm').submit(function(event) {
//             event.preventDefault();
//             $.ajax({
//                 type: 'POST',
//                 url: '', // Thay bằng URL cụ thể nếu cần
//                 data: $(this).serialize(),
//                 success: function(response) {
//                     Swal.fire({
//                         title: response.status.charAt(0).toUpperCase() + response.status.slice(1),
//                         text: response.message,
//                         icon: response.status, // 'success' hoặc 'error'
//                         confirmButtonText: 'OK'
//                     }).then((result) => {
//                         if (result.isConfirmed && response.status === 'success') {
//                             // Tải lại trang hoặc làm gì đó sau khi thành 
//                             window.location.reload();
//                         }
//                     });
//                 },
//                 error: function(xhr, status, error) {
//                     Swal.fire({
//                         title: 'Error',
//                         text: 'Đã có lỗi xảy ra!',
//                         icon: 'error',
//                         confirmButtonText: 'OK'
//                     });
//                 }
//             });
//         });

$('#personalForm').submit(function(event) {
            event.preventDefault();
            $.ajax({
                type: 'POST',
                url: '', // Thay bằng URL cụ thể nếu cần
                data: $(this).serialize(),
                success: function(response) {
                    Swal.fire({
                        title: response.status.charAt(0).toUpperCase() + response.status.slice(1),
                        text: response.message,
                        icon: response.status, // 'success' hoặc 'error'
                        confirmButtonText: 'OK'
                    }).then((result) => {
                        // console.log('Result:', result); 
                        // console.log('Response status:', response.status);
                        // console.log('Status comparison:', response.status === 'success');
                        if (result.isConfirmed && response.status === 'success') {
                            // Tải lại trang hoặc làm gì đó sau khi thành 
                            window.location.reload();
                        }
                    });
                },
                error: function(xhr, status, error) {
                    Swal.fire({
                        title: 'Error',
                        text: 'Đã có lỗi xảy ra!',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                }
            });
        });
$('#contactForm').submit(function(event) {
            event.preventDefault();
            $.ajax({
                type: 'POST',
                url: '', // Thay bằng URL cụ thể nếu cần
                data: $(this).serialize(),
                success: function(response) {
                    Swal.fire({
                        title: response.status.charAt(0).toUpperCase() + response.status.slice(1),
                        text: response.message,
                        icon: response.status, // 'success' hoặc 'error'
                        confirmButtonText: 'OK'
                    }).then((result) => {
                        // console.log('Result:', result); 
                        // console.log('Response status:', response.status);
                        // console.log('Status comparison:', response.status === 'success');
                        if (result.isConfirmed && response.status === 'success') {
                            // Tải lại trang hoặc làm gì đó sau khi thành 
                            window.location.reload();
                        }
                    });
                },
                error: function(xhr, status, error) {
                    Swal.fire({
                        title: 'Error',
                        text: 'Đã có lỗi xảy ra!',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                }
            });
        });

$('#educationForm').submit(function(event) {
            event.preventDefault();
            $.ajax({
                type: 'POST',
                url: '', // Thay bằng URL cụ thể nếu cần
                data: $(this).serialize(),
                success: function(response) {
                    console.log(response)
                    Swal.fire({
                        title: response.status.charAt(0).toUpperCase() + response.status.slice(1),
                        text: response.message,
                        icon: response.status, // 'success' hoặc 'error'
                        confirmButtonText: 'OK'
                    }).then((result) => {
                        console.log('Result:', result); 
                        console.log('Response status:', response.status);
                        console.log('Status comparison:', response.status === 'success');
                        if (result.isConfirmed && response.status === 'success') {
                            // Tải lại trang hoặc làm gì đó sau khi thành 
                            window.location.reload();
                        }
                    });
                },
                error: function(xhr, status, error) {
                    Swal.fire({
                        title: 'Error',
                        text: 'Đã có lỗi xảy ra!',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                }
            });
        });

$('#nhom_cn_Form').submit(function(event) {
            event.preventDefault();
            $.ajax({
                type: 'POST',
                url: '', // Thay bằng URL cụ thể nếu cần
                data: $(this).serialize(),
                success: function(response) {
                    console.log(response)
                    Swal.fire({
                        title: response.status.charAt(0).toUpperCase() + response.status.slice(1),
                        text: response.message,
                        icon: response.status, // 'success' hoặc 'error'
                        confirmButtonText: 'OK'
                    }).then((result) => {
                        console.log('Result:', result); 
                        console.log('Response status:', response.status);
                        console.log('Status comparison:', response.status === 'success');
                        if (result.isConfirmed && response.status === 'success') {
                            // Tải lại trang hoặc làm gì đó sau khi thành 
                            window.location.reload();
                        }
                    });
                },
                error: function(xhr, status, error) {
                    Swal.fire({
                        title: 'Error',
                        text: 'Đã có lỗi xảy ra!',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                }
            });
        });