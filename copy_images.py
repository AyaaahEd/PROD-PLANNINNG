import shutil

src1 = r"C:\Users\elavi\.gemini\antigravity\brain\610a4642-11ec-4ec7-986f-f8e01cf20f9d\media__1773917536884.jpg"
src2 = r"C:\Users\elavi\.gemini\antigravity\brain\610a4642-11ec-4ec7-986f-f8e01cf20f9d\media__1773917548206.jpg"
dest = r"c:\Users\elavi\Downloads\production-planning-master\production-planning-master\storefront\public\uploads"

shutil.copy(src1, dest)
shutil.copy(src2, dest)
