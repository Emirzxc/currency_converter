# Usage: python make_qr.py <url> <output.png>   (pip install qrcode[pil])
import sys, qrcode
qrcode.make(sys.argv[1], box_size=12, border=2).save(sys.argv[2])
