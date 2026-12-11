import { test, expect } from '@playwright/test';
test('complete seven challenges, retry wrong answer, and persist leaderboard', async ({ page }) => {
 test.setTimeout(60000);
 await page.goto('http://localhost:5173');
 await page.getByRole('button',{name:'Matikan suara',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Layanan dalam genggaman.'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'KSB Maju Pendidikan',exact:true})).toBeVisible();
 await page.waitForTimeout(1200);await page.screenshot({path:'tests/desktop.png'});
 const answers=['Meringankan biaya awal masuk pendidikan','Ambulans dan pendamping pasien rujukan','Meningkatkan kualitas hunian masyarakat','Petani dan peternak','Perikanan, termasuk nelayan','Mendorong kemandirian ekonomi masyarakat','Perlindungan dan kesejahteraan sosial'];
 for(let i=0;i<7;i++){
  await page.getByRole('button',{name:i===0?'Mulai eksplorasi':'Buka kartu layanan',exact:true}).click();
  await expect(page.getByText('Tujuan program',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Balik kartu',exact:true}).click();
  await page.getByRole('button',{name:'Mulai tantangan',exact:true}).click();
  await expect(page.getByRole('button',{name:'Konfirmasi jawaban',exact:true})).toBeDisabled();
  if(i===0){await page.getByRole('button',{name:'Membangun tempat usaha',exact:false}).click();await page.getByRole('button',{name:'Konfirmasi jawaban',exact:true}).click();await expect(page.getByRole('status')).toContainText('Belum tepat');}
  await page.getByRole('button',{name:answers[i],exact:false}).click();
  await page.getByRole('button',{name:'Konfirmasi jawaban',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Jawaban Anda tepat!'})).toBeVisible();
  await page.getByRole('button',{name:i===6?'Lihat penghargaan':'Jelajahi kartu berikutnya',exact:true}).click();
 }
 await expect(page.getByRole('heading',{name:'Penjelajah KSB Maju',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Main lagi',exact:true}).click();
 await page.getByRole('button',{name:'Papan pencapaian'}).click();
 await expect(page.getByText('Penjelajah 1', {exact:false})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:'Papan pencapaian'}).click();await expect(page.getByText('Penjelajah 1',{exact:false})).toBeVisible();
});
test('mobile layout and camera failure fallback',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('http://localhost:5173');
 await page.getByRole('button',{name:'Aktifkan kamera',exact:true}).click();
 await expect(page.getByText(/Izin kamera ditolak|Kamera\/model tidak tersedia/)).toBeVisible({timeout:15000});
 await expect(page.getByRole('button',{name:'Mulai eksplorasi',exact:true})).toBeEnabled();
 await page.screenshot({path:'tests/mobile.png',fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
