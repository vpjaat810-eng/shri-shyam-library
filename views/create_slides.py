from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

# Initialize presentation and set to 16:9 (1920x1080 equivalent)
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank_slide_layout = prs.slide_layouts[6]

# --- SLIDE 1: Cover ---
slide1 = prs.slides.add_slide(blank_slide_layout)
background = slide1.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = RGBColor(11, 61, 11) # Dark green theme

# Logo Top Left
slide1.shapes.add_picture('logo.jpg', Inches(0.5), Inches(0.5), height=Inches(1.5))

# Product Image Center
slide1.shapes.add_picture('bottle.jpg', Inches(5.5), Inches(1.5), height=Inches(5))

# Titles
txBox = slide1.shapes.add_textbox(Inches(1), Inches(3), Inches(4), Inches(2))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.text = "SajCare Noni Juice"
p.font.bold = True
p.font.size = Pt(44)
p.font.color.rgb = RGBColor(255, 255, 255)

p2 = tf.add_paragraph()
p2.text = "Health + Income Opportunity"
p2.font.size = Pt(24)
p2.font.color.rgb = RGBColor(200, 255, 200)

p3 = tf.add_paragraph()
p3.text = "Pay Less Earn More"
p3.font.italic = True
p3.font.size = Pt(20)
p3.font.color.rgb = RGBColor(255, 255, 255)


# --- SLIDE 2: How It Works ---
slide2 = prs.slides.add_slide(blank_slide_layout)

# Heading
txBox2 = slide2.shapes.add_textbox(Inches(0.5), Inches(0.5), Inches(8), Inches(1))
tf2 = txBox2.text_frame
tf2.text = "How It Works"
tf2.paragraphs[0].font.size = Pt(36)
tf2.paragraphs[0].font.bold = True

# 4 Points
points_box = slide2.shapes.add_textbox(Inches(0.5), Inches(2), Inches(8), Inches(4))
tf_points = points_box.text_frame
tf_points.text = "1. Activate Prime with ₹1,000 SajCare purchase."
tf_points.add_paragraph().text = "2. Register 2 direct active IDs within 15 days."
tf_points.add_paragraph().text = "3. Grow your network down to 10 levels."
tf_points.add_paragraph().text = "4. Earn daily level income active for 30 days."

for paragraph in tf_points.paragraphs:
    paragraph.font.size = Pt(24)

# Side Product Image
slide2.shapes.add_picture('bottle.jpg', Inches(9), Inches(1.5), height=Inches(5))


# --- SLIDE 3: Income Structure ---
slide3 = prs.slides.add_slide(blank_slide_layout)

# Heading
txBox3 = slide3.shapes.add_textbox(Inches(0.5), Inches(0.2), Inches(12), Inches(1))
tf3 = txBox3.text_frame
tf3.text = "Income Structure"
tf3.paragraphs[0].font.size = Pt(36)
tf3.paragraphs[0].font.bold = True
tf3.paragraphs[0].alignment = PP_ALIGN.CENTER

# Full width table image (scaled to fit nicely)
slide3.shapes.add_picture('table.jpg', Inches(1), Inches(1.5), width=Inches(11.333))


# --- SLIDE 4: Call to Action ---
slide4 = prs.slides.add_slide(blank_slide_layout)
slide4.background.fill.solid()
slide4.background.fill.fore_color.rgb = RGBColor(11, 61, 11)

# Heading
txBox4 = slide4.shapes.add_textbox(Inches(0), Inches(2), Inches(13.333), Inches(2))
tf4 = txBox4.text_frame
tf4.text = "Start Today"
tf4.paragraphs[0].font.size = Pt(54)
tf4.paragraphs[0].font.bold = True
tf4.paragraphs[0].color.rgb = RGBColor(255, 255, 255)
tf4.paragraphs[0].alignment = PP_ALIGN.CENTER

# Motivation & Contact
p_mot = tf4.add_paragraph()
p_mot.text = "Secure your health. Secure your future.\nContact: 8447906804 | 73572 71527"
p_mot.font.size = Pt(28)
p_mot.color.rgb = RGBColor(200, 255, 200)
p_mot.alignment = PP_ALIGN.CENTER

# Logo Bottom
slide4.shapes.add_picture('logo.jpg', Inches(5.9), Inches(5.5), height=Inches(1.5))

# Save Presentation
prs.save('SajCare_Presentation.pptx')
print("Presentation successfully generated: SajCare_Presentation.pptx")