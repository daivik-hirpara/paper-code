from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import io
import base64
import random

class VisualAnnotator:
    def __init__(self):
        # Neon palette
        self.colors = [
            (0, 243, 255),   # Neon Blue
            (189, 0, 255),   # Neon Purple
            (0, 255, 128),   # Neon Green
            (255, 0, 100),   # Neon Pink
            (255, 200, 0)    # Neon Orange
        ]

    def annotate_image(self, image: Image.Image, annotations: list) -> str:
        """
        Draws neon bounding boxes and labels on the image.
        Returns Base64 string of the annotated image.
        """
        # Create a separate layer for drawing to handle transparency
        overlay = Image.new('RGBA', image.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        
        # Darken original image slightly to make pop
        enhancer = ImageEnhance.Brightness(image)
        bg_image = enhancer.enhance(0.6).convert("RGBA")
        
        width, height = image.size
        
        # Dynamic Font Size (approx 2% of image width)
        font_size = int(max(20, width * 0.025))
        try:
            # Try loading a standard Windows font
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            try:
                 font = ImageFont.truetype("segoeui.ttf", font_size)
            except:
                 font = ImageFont.load_default() 
        
        for item in annotations:
            label = item.get("label", "Feature")
            box = item.get("box_2d") # [ymin, xmin, ymax, xmax] 0-1000 scale
            
            if not box or len(box) != 4: continue
            
            ymin, xmin, ymax, xmax = box
            
            # Normalize to pixels
            x1 = (xmin / 1000) * width
            y1 = (ymin / 1000) * height
            x2 = (xmax / 1000) * width
            y2 = (ymax / 1000) * height
            
            color = random.choice(self.colors)
            r, g, b = color
            
            # 1. Draw glowing background rect (Glass effect)
            # Fill with very low opacity
            draw.rectangle([x1, y1, x2, y2], fill=(r, g, b, 20), outline=(r, g, b, 200), width=max(2, int(width*0.005)))
            
            # 2. Draw Corner Accents (Cyberpunk style) - Thicker
            line_len = min(width, height) * 0.1
            line_width = max(3, int(width*0.008))
            
            # Top-Left
            draw.line([(x1, y1), (x1 + line_len, y1)], fill=color, width=line_width)
            draw.line([(x1, y1), (x1, y1 + line_len)], fill=color, width=line_width)
            # Bottom-Right
            draw.line([(x2, y2), (x2 - line_len, y2)], fill=color, width=line_width)
            draw.line([(x2, y2), (x2, y2 - line_len)], fill=color, width=line_width)
            
            # 3. Draw Label (Badge Style)
            # Calculate text size using getbbox (left, top, right, bottom)
            bbox = font.getbbox(label) 
            text_w = bbox[2] - bbox[0]
            text_h = bbox[3] - bbox[1]
            padding = int(font_size * 0.4)
            
            # Position label at top-left of box, but handle edge cases
            text_x = x1
            text_y = y1 - (text_h + padding * 2) - 10
            
            # If label goes off top, move it inside/below
            if text_y < 0:
                text_y = y1 + 10
            
            # Draw Label Background
            draw.rounded_rectangle(
                [text_x, text_y, text_x + text_w + padding*2, text_y + text_h + padding*2],
                radius=10,
                fill=(r, g, b, 255) # Solid neon color
            )
            
            # Draw Text (Black for contrast on neon)
            draw.text((text_x + padding, text_y + padding), label, fill=(0, 0, 0), font=font)

        # Combine
        combined = Image.alpha_composite(bg_image, overlay)
        combined = combined.convert("RGB")
        
        # To Base64
        buffered = io.BytesIO()
        combined.save(buffered, format="PNG")
        return base64.b64encode(buffered.getvalue()).decode('utf-8')
