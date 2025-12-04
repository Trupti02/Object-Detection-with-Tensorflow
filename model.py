from ultralytics import YOLO
from PIL import Image, ImageDraw

model = YOLO("yolov8n.pt")  # Auto downloads correctly

TRAFFIC_CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

def detect(image: Image.Image, conf=0.4):
    return model.predict(image, conf=conf)

def draw_detections(image: Image.Image, results):
    img = image.copy()
    draw = ImageDraw.Draw(img)

    r = results[0]
    for box in r.boxes:
        cls = int(box.cls[0])
        if cls not in TRAFFIC_CLASSES:
            continue

        score = float(box.conf[0])
        x1, y1, x2, y2 = box.xyxy[0].tolist()
        label = f"{model.names[cls]} {score:.2f}"

        draw.rectangle([x1, y1, x2, y2], outline="red", width=3)
        draw.text((x1, y1), label, fill="red")

    return img
