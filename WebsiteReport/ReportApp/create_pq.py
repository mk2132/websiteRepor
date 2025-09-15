import os
import sys
from pathlib import Path
from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.shared import OxmlElement, qn
import win32com.client
from datetime import datetime
import json
import pythoncom

class WordTemplateFiller:
    def __init__(self, template_path):
        """
        Khởi tạo với đường dẫn template Word
        
        Args:
            template_path (str): Đường dẫn đến file template Word
        """
        self.template_path = template_path
        self.document = Document(template_path)
        
    def fill_placeholders(self, data,  bold_placeholders=None, italic_placeholders=None):
        """
        Điền dữ liệu vào các placeholder trong document với khả năng định dạng
        
        Args:
            data (dict): Dictionary chứa dữ liệu cần điền
                    Format: {'{{placeholder}}': 'value'}
            bold_placeholders (list): Danh sách các placeholder cần in đậm
            italic_placeholders (list): Danh sách các placeholder cần in nghiêng
        """
        if bold_placeholders is None:
            bold_placeholders = []
        if italic_placeholders is None:
            italic_placeholders = []
        
        # Điền dữ liệu trong paragraphs
        for paragraph in self.document.paragraphs:
            self._replace_placeholders_in_paragraph(paragraph, data, bold_placeholders, italic_placeholders)
        
        # Điền dữ liệu trong tables
        for table in self.document.tables:
            for row in table.rows:
                for cell in row.cells:
                    for cell_paragraph in cell.paragraphs:
                        self._replace_placeholders_in_paragraph(cell_paragraph, data, bold_placeholders, italic_placeholders)
    def _replace_placeholders_in_paragraph(self, paragraph, data, bold_placeholders, italic_placeholders):
        """
        Thay thế placeholder trong paragraph với giữ nguyên định dạng
        
        Args:
            paragraph: Paragraph object
            data (dict): Dữ liệu thay thế
            bold_placeholders (list): Danh sách placeholder cần in đậm
            italic_placeholders (list): Danh sách placeholder cần in nghiêng
        """
        for placeholder, value in data.items():
            if placeholder in paragraph.text:
                # Tìm và thay thế placeholder trong runs
                make_bold = placeholder in bold_placeholders
                make_italic = placeholder in italic_placeholders
                self._replace_in_runs(paragraph, placeholder, str(value), make_bold, make_italic)
    
    def _replace_in_runs(self, paragraph, placeholder, value, make_bold=False, make_italic=False):
        """
        Thay thế text trong runs để giữ nguyên formatting
        
        Args:
            paragraph: Paragraph object
            placeholder (str): Placeholder cần thay thế
            value (str): Giá trị thay thế
            make_bold (bool): Có in đậm không
            make_italic (bool): Có in nghiêng không
        """
        # Ghép tất cả text trong paragraph
        full_text = paragraph.text
        
        if placeholder not in full_text:
            return
        
        # Tìm vị trí của placeholder
        placeholder_start = full_text.find(placeholder)
        placeholder_end = placeholder_start + len(placeholder)
        
        # Tìm run chứa placeholder
        current_pos = 0
        target_run = None
        target_start_in_run = 0
        
        for run in paragraph.runs:
            run_length = len(run.text)
            if current_pos <= placeholder_start < current_pos + run_length:
                target_run = run
                target_start_in_run = placeholder_start - current_pos
                break
            current_pos += run_length
        
        if target_run is None:
            # Fallback: thay thế toàn bộ text
            paragraph.text = full_text.replace(placeholder, value)
            if make_bold or make_italic:
                for run in paragraph.runs:
                    if value in run.text:
                        if make_bold:
                            run.bold = True
                        if make_italic:
                            run.italic = True
            return
        
        # Lưu lại font formatting của run gốc
        original_font = target_run.font
        
        # Thay thế text trong run
        run_text = target_run.text
        if placeholder_start >= current_pos and placeholder_end <= current_pos + len(run_text):
            # Placeholder hoàn toàn nằm trong run này
            before_text = run_text[:target_start_in_run]
            after_text = run_text[target_start_in_run + len(placeholder):]
            
            # Tạo text mới
            new_text = before_text + value + after_text
            target_run.text = new_text
            
            # Áp dụng formatting cho phần value
            if make_bold or make_italic:
                # Tạo run mới cho phần có định dạng
                if before_text:
                    # Tách run thành nhiều phần
                    target_run.text = before_text
                    
                    # Tạo run có định dạng cho value
                    formatted_run = paragraph.add_run(value)
                    formatted_run.font.name = original_font.name
                    formatted_run.font.size = original_font.size
                    formatted_run.font.color.rgb = original_font.color.rgb
                    if make_bold:
                        formatted_run.bold = True
                    if make_italic:
                        formatted_run.italic = True
                    
                    # Tạo run cho phần sau
                    if after_text:
                        after_run = paragraph.add_run(after_text)
                        after_run.font.name = original_font.name
                        after_run.font.size = original_font.size
                        after_run.font.color.rgb = original_font.color.rgb
                else:
                    # Chỉ có value và after_text
                    target_run.text = value
                    if make_bold:
                        target_run.bold = True
                    if make_italic:
                        target_run.italic = True
                    
                    if after_text:
                        after_run = paragraph.add_run(after_text)
                        after_run.font.name = original_font.name
                        after_run.font.size = original_font.size
                        after_run.font.color.rgb = original_font.color.rgb
        else:
            # Placeholder trải dài qua nhiều runs - fallback
            paragraph.text = full_text.replace(placeholder, value)
            if make_bold or make_italic:
                for run in paragraph.runs:
                    if value in run.text:
                        if make_bold:
                            run.bold = True
                        if make_italic:
                            run.italic = True
    
    # def add_table_data(self, table_data, table_index=0):
    #     """
    #     Thêm dữ liệu vào bảng với khả năng tự động tăng dòng
        
    #     Args:
    #         table_data (list): Danh sách dữ liệu cho bảng
    #                         Format: [['col1', 'col2', 'col3'], ...]
    #         table_index (int): Chỉ số bảng (0 = bảng đầu tiên)
    #     """
    #     if table_index >= len(self.document.tables):
    #         print(f"Không tìm thấy bảng với index {table_index}")
    #         return
        
    #     table = self.document.tables[table_index]
        
    #     # Xóa các dòng dữ liệu cũ (giữ lại header)
    #     rows_to_remove = []
    #     for i, row in enumerate(table.rows):
    #         if i > 0:  # Giữ lại dòng header (dòng đầu tiên)
    #             rows_to_remove.append(row)
        
    #     # Xóa các dòng cũ
    #     for row in rows_to_remove:
    #         table._element.remove(row._element)
        
    #     # Thêm dữ liệu mới
    #     for row_data in table_data:
    #         new_row = table.add_row()
    #         for i, cell_data in enumerate(row_data):
    #             if i < len(new_row.cells):
    #                 new_row.cells[i].text = str(cell_data)
    #                 # Căn giữa text
    #                 new_row.cells[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    def append_rows_to_table(self,table, data):
        if len(table.columns) != len(data[0]):
            # print(f"Số cột trong bảng ({len(table.columns)}) không khớp với số cột trong dữ liệu ({len(data[0])}).")
            return False
        for row_data in data:
            # print(row_data[2])
            # print("len",len(row_data[2]))
            # new_row = table.add_row()
            # for col_idx, cell_data in enumerate(row_data):
            #     print("len",len(cell_data))
            #     print(f"Index: {col_idx}, Value: {cell_data}")
            #     cell = row.cells[col_idx]
            #     cell.text = cell_data
            #     paragraph = cell.paragraphs[0]
            #     paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            # has_more_than_two = False
            # for item in data:
            #     if isinstance(item, list):
            #         if len(item) > 2:
            #             print(item)
            #     else:
            #         if len(str(item).split()) > 2:  # Kiểm tra số từ trong chuỗi
            #             has_more_than_two = True
            #             break

            # if has_more_than_two:
            #     print("Mảng có phần tử chứa hơn 2 dữ liệu.")
            # else:
            #     print("Mảng không có phần tử nào chứa hơn 2 dữ liệu.")
            row = table.add_row()  # Thêm hàng mới cho row_data hiện tại
            # for col_idx, cell_data in enumerate(row_data):
            #     print(f"Index: {col_idx}, Value: {cell_data}")
            #     if col_idx == 2 and isinstance(cell_data, (list, tuple)):
            # # Xử lý từng phần tử trong danh sách thành hàng riêng
            #         for sub_data in cell_data:
            #             print(sub_data)
            #             new_row = table.add_row()  # Thêm hàng mới cho mỗi phần tử
            #             cell = new_row.cells[col_idx]  # Gán vào cột tương ứng
            #             cell.text = str(sub_data)
            #             paragraph = cell.paragraphs[0]
            #             paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            #     else:
            #         # Xử lý bình thường cho các ô khác
            #         cell = row.cells[col_idx]
            #         cell.text = str(cell_data)
            #         paragraph = cell.paragraphs[0]
            #         paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            # print()
            for col_idx, cell_data in enumerate(row_data):
                # print(f"Index: {col_idx}, Value: {cell_data}")
                # print("cell_data",cell_data)
                # col_idx = 2  # Target the third column
                # cell = row.cells[col_idx]
                # cell.text = str(cell_data[col_idx])
                if col_idx == 3 and isinstance(cell_data, (list, tuple)):
                    # Xử lý từng phần tử trong danh sách trong cùng hàng
                    for sub_idx, sub_data in enumerate(cell_data):
                        # Gán vào cột tương ứng, bắt đầu từ col_idx
                        
                        # print(f"Index sub: {sub_idx}, Value sub: {sub_data}")
                        row = table.add_row()
                        cell = row.cells[col_idx]
                        cell.text = str(sub_data)
                        paragraph = cell.paragraphs[0]
                        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
                else:
                    # Xử lý bình thường cho các ô khác
                    cell = row.cells[col_idx]
                    cell.text = str(cell_data)
                    paragraph = cell.paragraphs[0]
                    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            
            # Kiểm tra nếu row_data có đúng 2 phần tử, thêm một hàng mới
            # if len(row_data) == 2:
            #     new_row = table.add_row()  # Thêm một hàng mới
            #     # Tùy chọn: Gán giá trị mặc định cho các ô trong hàng mới (nếu cần)
            #     for i in range(len(table.columns)):  # Lặp qua số cột của bảng
            #         new_row.cells[i].text = ""  # Gán chuỗi rỗng hoặc giá trị mặc định
            #         paragraph = new_row.cells[i].paragraphs[0]
            #         paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
                
        return True
    def find_table_by_index(self,doc, placeholder, table_index):
        if table_index < len(doc.tables):
            return doc.tables[table_index]
        return None
    def create_new_table(self,pos, data,position='end'):
        """
        Tạo bảng mới với dữ liệu
        
        Args:
            headers (list): Danh sách tiêu đề cột
            data (list): Dữ liệu cho bảng
            position (str): Vị trí thêm bảng ('end' hoặc 'start')
        """
        # Tạo bảng mới
        # table = self.document.add_table(rows=1, cols=len(headers))
        # table.style = 'Table Grid'
        
        # Thêm headers
        # header_row = table.rows[0]
        # for i, header in enumerate(headers):
        #     header_row.cells[i].text = header
        #     header_row.cells[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        #     # Làm đậm header
        #     header_row.cells[i].paragraphs[0].runs[0].bold = True
        
        # # Thêm dữ liệu
        # for row_data in data:
        #     new_row = table.add_row()
        #     for i, cell_data in enumerate(row_data):
        #         if i < len(new_row.cells):
        #             new_row.cells[i].text = str(cell_data)
        #             new_row.cells[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        revenue_data = [[str(i + 1)] + row for i, row in enumerate(data)]

        if pos == '{{table1}}':
        # Thêm khoảng trắng sau bảng
            table_placeholder = pos
            insert_position1 = None
            for para in self.document.paragraphs:
                if table_placeholder in para.text:
                    insert_position1 = para._element
                    para.text = para.text.replace(table_placeholder, "")
                    break

            if insert_position1 is not None:
                table1 = self.find_table_by_index(self.document, table_placeholder, 0)
            #     if table1 is not None:
            #         if self.append_rows_to_table(table1, revenue_data):
            #             print("Đã chèn dữ liệu vào bảng tại {{table1}}.")
            #         else:
            #             print("Lỗi: Không thể chèn dữ liệu vào bảng tại {{table1}} do số cột không khớp.")
            #     else:
            #         print("Không tìm thấy bảng cho {{table1}} (bảng đầu tiên).")
            # else:
            #     print("Không tìm thấy placeholder '{{table1}}' trong tài liệu.")

        elif pos == '{{table2}}':
            table_placeholder1 = pos
            insert_position2 = None
            for para in self.document.paragraphs:
                if table_placeholder1 in para.text:
                    insert_position2 = para._element
                    # Xóa placeholder {{table}}
                    para.text = para.text.replace(table_placeholder1, "")
                    break
            if insert_position2 is not None:
                table2 = self.find_table_by_index(self.document, table_placeholder1, 1)
                if table2 is not None:
                    if self.append_rows_to_table(table2, revenue_data):
                        print("Đã chèn dữ liệu vào bảng tại {{table2}}.")
                    else:
                        print("Lỗi: Không thể chèn dữ liệu vào bảng tại {{table2}} do số cột không khớp.")
                else:
                    print("Không tìm thấy bảng cho {{table2}} (bảng đầu tiên).")
            else:
                print("Không tìm thấy placeholder '{{table2}}' trong tài liệu.")
            print(2)
    
    # def save_as_word(self, output_path):
        
    #     """
    #     Lưu document dưới dạng file Word
        
    #     Args:
    #         output_path (str): Đường dẫn file đầu ra
    #     """
    #     self.document.save(output_path)
    #     print(f"Đã lưu file Word: {output_path}")
    
    def save_as_pdf(self, output_path):
        pythoncom.CoInitialize()
        """
        Chuyển đổi và lưu document dưới dạng PDF
        
        Args:
            output_path (str): Đường dẫn file PDF đầu ra
        """

        try:
            # Tạo file Word tạm thời
            
            temp_word_path = output_path.replace('.pdf', '_temp.docx')
            self.document.save(temp_word_path)
            
            
            # Chuyển đổi sang PDF bằng COM
            word_app = win32com.client.Dispatch('Word.Application')
            word_app.Visible = False
            
            
            # Mở file Word
            doc = word_app.Documents.Open(os.path.abspath(temp_word_path))
            
            
            # Lưu dưới dạng PDF
            doc.SaveAs2(os.path.abspath(output_path), FileFormat=17)  # 17 = PDF format
            
            
            # Đóng và dọn dẹp
            doc.Close()
            word_app.Quit()
            
            # Xóa file tạm
            os.remove(temp_word_path)
            
            print(f"Đã lưu file PDF: {output_path}")
            
        except Exception as e:
            print(f"Lỗi khi chuyển đổi PDF: {str(e)}")
            print("Lưu ý: Cần cài đặt Microsoft Word để chuyển đổi PDF")

def main():
    """
    Ví dụ sử dụng
    """
    # Đường dẫn file template
    template_path = "template2.docx"
    
    # Kiểm tra file template có tồn tại
    # if not os.path.exists(template_path):
    #     print(f"Không tìm thấy file template: {template_path}")
    #     print("Vui lòng tạo file template.docx với các placeholder như {{name}}, {{date}}, etc.")
    #     return
    
    # Tạo đối tượng xử lý
    filler = WordTemplateFiller(template_path)
    
    # Dữ liệu để điền vào template
    template_data = {
        '{{name_pd}}': 'DLRR',
        '{{name_p}}': 'DLRR',
        '{{date}}': datetime.now().strftime("ngày %d tháng %m năm %Y"),
        '{{date_full}}': datetime.now().strftime('%d/%m/%Y'),
        # '{{company}}': 'Công ty TNHH ABC',
        # '{{position}}': 'Giám đốc',
        # '{{phone}}': '0123456789',
        # '{{email}}': 'example@email.com',
        # '{{address}}': '123 Đường ABC, Quận 1, TP.HCM'
    }
    
    # Danh sách placeholder cần in đậm
    bold_placeholders = ['{{name_pd}}', '{{company}}']
    
    # Danh sách placeholder cần in nghiêng
    italic_placeholders = ['{{date}}', '{{email}}']
    
    # Điền dữ liệu vào template với định dạng
    filler.fill_placeholders(template_data,bold_placeholders, italic_placeholders)
    
    # Dữ liệu cho bảng sản phẩm
    # product_data = [
    #     ['Sản phẩm A', '10', '100,000', '1,000,000'],
    #     ['Sản phẩm B', '5', '200,000', '1,000,000'],
    #     ['Sản phẩm C', '3', '150,000', '450,000'],
    #     ['Sản phẩm D', '8', '75,000', '600,000'],
    #     ['Sản phẩm E', '12', '50,000', '600,000']
    # ]
    
    # Thêm dữ liệu vào bảng có sẵn (nếu có)
    # if len(filler.document.tables) > 0:
    #     filler.add_table_data(product_data, table_index=0)
    
    # Tạo bảng mới - Thông tin nhân viên
    
    
    # Tạo bảng mới - Báo cáo doanh thu
    # revenue_headers = ['STT', 'Tên viết tắt của ứng dụng', 'Loại đề nghị (*)', 'Lý do', 'Tên tài khoản đã được cấp']
    # revenue_data = [
    #     ['Tháng 1', '100,000,000', '70,000,000', '30,000,000', '30%'],
    #     ['Tháng 2', '120,000,000', '80,000,000', '40,000,000', '33%'],
    #     ['Tháng 3', '150,000,000', '90,000,000', '60,000,000', '40%'],
    #     ['Tháng 4', '180,000,000', '110,000,000', '70,000,000', '39%'],
    #     ['Tháng 5', '200,000,000', '130,000,000', '70,000,000', '35%']
    # ]

    
    # filler.create_new_table(revenue_headers, revenue_data)
    
    # # Lưu file Word
    # output_word = "output_document.docx"
    # filler.save_as_word(output_word)
    
    # # Lưu file PDF
    # output_pdf = "output_document.pdf"
    # filler.save_as_pdf(output_pdf)
    
    print("Hoàn thành xử lý!")


# # Hàm tạo bảng
# def create_new_table(doc, headers, data):
#     # Tạo bảng với số cột bằng số tiêu đề và số hàng bằng số dòng dữ liệu + 1 (cho tiêu đề)
#     table = doc.add_table(rows=len(data) + 1, cols=len(headers))
#     table.style = 'Table Grid'  # Áp dụng kiểu bảng
    
#     # Thêm tiêu đề vào hàng đầu tiên
#     for col_idx, header in enumerate(headers):
#         table.cell(0, col_idx).text = header
    
#     # Thêm dữ liệu vào các hàng tiếp theo
#     for row_idx, row_data in enumerate(data, start=1):
#         for col_idx, cell_data in enumerate(row_data):
#             table.cell(row_idx, col_idx).text = cell_data
#     print(4)
#     return table

# Dữ liệu bảng


# def create_sample_template():
#     """
#     Tạo file template mẫu
#     """
#     doc = Document()
    
#     # Tiêu đề
#     title = doc.add_heading('BÁO CÁO TỔNG HỢP', 0)
#     title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
#     # Thông tin cơ bản
#     doc.add_paragraph(f"Tên: {{{{name}}}}")
#     doc.add_paragraph(f"Tên PD: {{{{name_pd}}}}")
#     doc.add_paragraph(f"Ngày: {{{{date}}}}")
#     doc.add_paragraph(f"Công ty: {{{{company}}}}")
#     doc.add_paragraph(f"Chức vụ: {{{{position}}}}")
#     doc.add_paragraph(f"Điện thoại: {{{{phone}}}}")
#     doc.add_paragraph(f"Email: {{{{email}}}}")
#     doc.add_paragraph(f"Địa chỉ: {{{{address}}}}")
    
#     doc.add_paragraph()
    
#     # Tạo bảng mẫu
#     doc.add_heading('Bảng sản phẩm', level=1)
#     table = doc.add_table(rows=1, cols=4)
#     table.style = 'Table Grid'
    
#     # Header
#     headers = ['Tên sản phẩm', 'Số lượng', 'Đơn giá', 'Thành tiền']
#     header_row = table.rows[0]
#     for i, header in enumerate(headers):
#         header_row.cells[i].text = header
#         header_row.cells[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
#         header_row.cells[i].paragraphs[0].runs[0].bold = True
    
#     # Thêm dòng mẫu
#     sample_row = table.add_row()
#     sample_row.cells[0].text = "Sản phẩm mẫu"
#     sample_row.cells[1].text = "1"
#     sample_row.cells[2].text = "100,000"
#     sample_row.cells[3].text = "100,000"
    
#     doc.save('template.docx')
#     print("Đã tạo file template.docx")

if __name__ == "__main__":
    # Tạo template mẫu nếu chưa có
    # if not os.path.exists('template.docx'):
    #     create_sample_template()
    
    # Chạy chương trình chính
    main()