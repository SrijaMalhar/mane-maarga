"""Records docs/assets/checks.mp4: three checks in the live demo, with captions in English and Kannada.

    cd frontend && npm run dev                      # the in-browser demo on :5173
    python scripts/record_clip.py                   # writes a .webm into clip-raw/
    ffmpeg -ss 0.8 -i clip-raw/*.webm -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p \
        -movflags +faststart docs/assets/checks.mp4
    ffmpeg -i docs/assets/checks.mp4 -vf "fps=12,scale=860:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" docs/assets/checks.gif

The screens are the real app; the caption band and the cursor ring are drawn into the page for the recording only.
"""

import asyncio
import os

from playwright.async_api import async_playwright

BASE = os.environ.get("BASE", "http://localhost:5173")
INJECT = r"""
(() => {
  if (document.getElementById('cap')) return; if (!document.querySelector('.rail')) document.documentElement.style.setProperty('--rail','0px');
  const st = document.createElement('style');
  st.textContent = `
  #cap{position:fixed;left:var(--rail,0px);right:0;bottom:0;height:150px;background:#E5EBEC;border-top:1px solid #1F3D2F;z-index:99999;padding:22px 80px;box-sizing:border-box;font-family:var(--font-display);transition:opacity .35s}
  #cap b{display:block;font-size:44px;line-height:1.1;font-weight:640;color:#1F3D2F;letter-spacing:-.01em}
  #cap i{display:block;font-style:normal;font-family:var(--font-kn-display);font-size:28px;color:#A5452A;margin-top:8px}
  #cur{position:fixed;width:22px;height:22px;border-radius:50%;background:rgba(31,61,47,.18);border:2px solid #1F3D2F;z-index:100000;pointer-events:none;transform:translate(-50%,-50%);transition:transform .12s}
  #cur.down{transform:translate(-50%,-50%) scale(.7);background:rgba(201,143,26,.5)}
  main{padding-bottom:170px!important}`;
  document.head.appendChild(st);
  const c=document.createElement('div');c.id='cap';document.body.appendChild(c);
  const k=document.createElement('div');k.id='cur';k.style.left='-50px';k.style.top='-50px';document.body.appendChild(k);
  addEventListener('mousemove',e=>{k.style.left=e.clientX+'px';k.style.top=e.clientY+'px'},true);
  addEventListener('mousedown',()=>k.classList.add('down'),true);
  addEventListener('mouseup',()=>k.classList.remove('down'),true);
})()
"""


async def cap(pg, en, kn):
    await pg.evaluate(INJECT)
    await pg.evaluate(
        "([en,kn])=>{const c=document.getElementById('cap');c.style.opacity=0;setTimeout(()=>{c.innerHTML='<b></b><i lang=kn></i>';c.querySelector('b').textContent=en;c.querySelector('i').textContent=kn;c.style.opacity=1},300)}",
        [en, kn],
    )


async def glide(pg, loc, steps=25):
    await loc.evaluate(
        "e=>{const r=e.getBoundingClientRect();if(r.bottom>innerHeight-170||r.top<60)e.scrollIntoView({block:'center'})}"
    )
    await pg.wait_for_timeout(300)
    box = await loc.bounding_box()
    await pg.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, steps=steps)


async def click(pg, loc):
    await glide(pg, loc)
    await pg.wait_for_timeout(250)
    await pg.mouse.down()
    await pg.wait_for_timeout(120)
    await pg.mouse.up()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(
            viewport={"width": 1600, "height": 900},
            record_video_dir=os.environ.get("OUT", "clip-raw"),
            record_video_size={"width": 1600, "height": 900},
        )
        pg = await ctx.new_page()
        # 1. A Kannada land record against an English case
        await pg.goto(BASE + "/?demo#/verification?case=2")
        await pg.wait_for_selector(".vd-compare")
        await pg.wait_for_timeout(600)
        await pg.mouse.move(800, 300)
        await cap(pg, "A land record in Kannada. A case file in English.", "ಕನ್ನಡದ ದಾಖಲೆ, ಇಂಗ್ಲಿಷ್ ಕಡತ.")
        await click(pg, pg.locator("summary", has_text="Show the document"))
        await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('.vd-preview').scrollIntoView({block:'center'})")
        await pg.wait_for_timeout(2600)
        await pg.evaluate(
            "document.querySelector('details.vd-doc').open=false; document.querySelector('.vd-compare').scrollIntoView({block:'center'})"
        )
        await pg.wait_for_timeout(1200)
        await glide(pg, pg.get_by_role("row", name="Village"))
        await pg.wait_for_timeout(1500)
        await cap(
            pg,
            "Same village, two scripts. A name that differs goes to a person.",
            "ಒಂದೇ ಗ್ರಾಮ, ಎರಡು ಲಿಪಿ. ಬೇರೆಯಾದ ಹೆಸರನ್ನು ವ್ಯಕ್ತಿ ನೋಡುತ್ತಾರೆ.",
        )
        await glide(pg, pg.get_by_role("row", name="Beneficiary name"))
        await pg.wait_for_timeout(3200)
        # 2. The public record
        await pg.goto(BASE + "/?demo#/log")
        await pg.wait_for_selector("text=Signature valid")
        await pg.wait_for_timeout(300)
        await cap(pg, "Every approval goes into a signed public record.", "ಪ್ರತಿ ಅನುಮೋದನೆ ಸಹಿ ಮಾಡಿದ ಸಾರ್ವಜನಿಕ ದಾಖಲೆಗೆ.")
        await pg.mouse.move(800, 400)
        await pg.wait_for_timeout(1500)
        await click(pg, pg.get_by_role("button", name="Verify").first)
        await pg.wait_for_timeout(500)
        await pg.evaluate("document.querySelector('.plog-climb').scrollIntoView({block:'center'})")
        await pg.wait_for_timeout(1800)
        await cap(
            pg,
            "Change one amount, and the proof fails. In your own browser.",
            "ಒಂದು ಮೊತ್ತ ಬದಲಿಸಿದರೆ ಪುರಾವೆ ಮುರಿಯುತ್ತದೆ. ನಿಮ್ಮದೇ ಬ್ರೌಸರ್‌ನಲ್ಲಿ.",
        )
        await click(pg, pg.get_by_role("button", name="Try a forged entry"))
        await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('.plog-verdict.bad').scrollIntoView({block:'center'})")
        await pg.wait_for_timeout(3200)
        # 3. Linked cases
        await pg.goto(BASE + "/?demo#/linked")
        await pg.wait_for_timeout(1200)
        await cap(pg, "One photo, filed for two families.", "ಒಂದು ಫೋಟೋ, ಎರಡು ಕುಟುಂಬಗಳಿಗೆ.")
        await pg.mouse.move(700, 350, steps=20)
        await pg.wait_for_timeout(2500)
        await pg.mouse.wheel(0, 380)
        await pg.wait_for_timeout(2600)
        await cap(pg, "Each link says why. A person decides.", "ಪ್ರತಿ ಕೊಂಡಿಗೂ ಕಾರಣ. ತೀರ್ಮಾನ ವ್ಯಕ್ತಿಯದು.")
        await pg.wait_for_timeout(3000)
        await ctx.close()
        await b.close()


asyncio.run(main())
