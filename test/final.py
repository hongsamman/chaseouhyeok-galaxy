import asyncio, os
from playwright.async_api import async_playwright

BASE = "file:///workspace/work/chaseohyeok-galaxy/index.html"
OUT = "/workspace/work/chaseohyeok-galaxy/shots"

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()

        # ── desktop ──
        ctx = await b.new_context(viewport={"width": 1500, "height": 960}, device_scale_factor=2, reduced_motion="reduce")
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await pg.goto(BASE)
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{OUT}/final-1-lock.png")

        await pg.click("#fingerprint")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{OUT}/final-2-home.png")

        await pg.click('[data-app="kakao"]')
        await pg.wait_for_timeout(450)
        await pg.click('[data-chat="wife"]')
        await pg.wait_for_timeout(500)

        # 대화 중 실제 답장 확인 (여러 키워드)
        async def send(text, wait=2600):
            await pg.fill("#chatInput", text)
            await pg.press("#chatInput", "Enter")
            await pg.wait_for_timeout(wait)

        await send("오늘 늦어서 미안해요. 지금 들어가는 길이에요.")
        await pg.screenshot(path=f"{OUT}/final-3-chat.png")
        await send("계약 3년이 이제 얼마 안 남았네요.")
        await send("누구랑 있었냐고 물으셨죠? 대학 동기들이었어요.")
        await send("반지도 고마워요. 근데 왜 이름을 안 새겼어요?")
        reply_texts = await pg.evaluate("""() => Array.from(document.querySelectorAll('#chatBody .kt-row.me .bub')).slice(-8).map(e=>e.textContent)""")
        print("REPLIES:", reply_texts)

        await pg.keyboard.press("Escape")
        await pg.wait_for_timeout(300)
        await pg.keyboard.press("Escape")
        await pg.wait_for_timeout(300)
        await pg.click('[data-app="notes"]')
        await pg.wait_for_timeout(400)
        await pg.click('[data-note="0"]')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f"{OUT}/final-4-note.png")

        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(250)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(250)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(250)
        await pg.click('[data-app="phone"]')
        await pg.wait_for_timeout(400)
        await pg.click("#incomingCard")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{OUT}/final-5-call.png")
        await pg.click("#callAccept")
        await pg.wait_for_timeout(21500)
        await pg.screenshot(path=f"{OUT}/final-6-call-active.png")
        await pg.click("#callEnd")
        await pg.wait_for_timeout(500)

        # 거절 경로 확인
        await pg.click("#incomingCard")
        await pg.wait_for_timeout(600)
        await pg.click("#callDecline")
        await pg.wait_for_timeout(2200)
        toast = await pg.evaluate("() => { const t=document.querySelector('#toast'); return t.hidden? 'hidden' : t.innerText.replace(/\\n/g,' | '); }")
        print("DECLINE TOAST:", toast)
        await pg.wait_for_timeout(3000)
        tail = await pg.evaluate("() => { const c=[...document.querySelectorAll('#chatList .chat-row')][0]; return c ? c.innerText.replace(/\\n/g,' | ') : 'none'; }")
        print("WIFE ROW:", tail)

        print("ERRORS:", errs or "none")
        await ctx.close()

        # ── mobile ──
        mob = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True, reduced_motion="reduce")
        mp = await mob.new_page()
        await mp.goto(BASE)
        await mp.wait_for_timeout(800)
        await mp.screenshot(path=f"{OUT}/final-7-mobile-lock.png")
        await mp.click("#fingerprint")
        await mp.wait_for_timeout(700)
        await mp.click('[data-app="kakao"]')
        await mp.wait_for_timeout(400)
        await mp.click('[data-chat="wife"]')
        await mp.wait_for_timeout(400)
        await mp.fill("#chatInput", "지금 집 앞이에요. 문 열어둘게요.")
        await mp.press("#chatInput", "Enter")
        await mp.wait_for_timeout(2800)
        await mp.screenshot(path=f"{OUT}/final-8-mobile-chat.png")

        await b.close()

asyncio.run(main())
