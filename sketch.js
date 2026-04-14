let frames = [];
let myIframe;
// let clickSound; // 若要加入音效，請解開註解並載入音效檔

function preload() {
  // clickSound = loadSound('projector_click.mp3'); // 建議使用像放映機開關的聲音
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  // 1. Iframe 整合：依舊保留在右側
  myIframe = createElement('iframe');
  myIframe.position(width * 0.45, 50);
  myIframe.size(width * 0.5, height - 100);
  myIframe.style('border', '5px solid #333'); // 加個粗邊框像螢幕
  myIframe.style('border-radius', '10px');
  myIframe.style('background-color', 'rgba(255, 255, 255, 0.9)');
  myIframe.style('box-shadow', '0 15px 30px rgba(0,0,0,0.5)');
  myIframe.attribute('src', 'week1/index.html'); // 修正路徑

  // 設定六週作業的資料
  let weekData = [
    { title: "Week 1: 初探程式", url: "week1/index.html" }, // 修正路徑
    { title: "Week 2: 變數與圖形", url: "week2/index.html" }, // 修正路徑
    { title: "Week 3: 迴圈結構", url: "week3.html" },
    { title: "Week 4: 陣列與資料", url: "week4.html" },
    { title: "Week 5: 函式封裝", url: "week5.html" },
    { title: "Week 6: 期中成果", url: "week6.html" }
  ];

  // 2. Class：利用 Class 建立膠捲幀物件 (從下往上排列)
  for (let i = 0; i < 6; i++) {
    // 修改這裡以解決周1被切到的問題
    // 計算每一幀的 y 座標，讓它們在更中央的範圍由下往上排列
    let y = map(i, 0, 5, height * 0.75, height * 0.2); // 微調範圍
    let x = width * 0.22; // 膠捲中心 x 座標
    frames.push(new FilmFrame(x, y, weekData[i].title, weekData[i].url, i + 1));
  }
}

function draw() {
  // 深色、復古棕色的背景，營造電影院的感覺
  background(15, 10, 5);

  // 3. 視角切換 (Parallax)：保留輕微的滑鼠視差效果
  let moveX = map(mouseX, 0, width, 10, -10);
  let moveY = map(mouseY, 0, height, 8, -8);

  push();
  translate(moveX, moveY);

  // 改良的背景裝飾與光線效果
  drawRetroBackgroundElements();

  // 改良的彎曲膠捲邊帶
  drawCurvedFilmStrips();

  // 顯示所有膠捲幀，並檢查滑鼠懸停狀態
  let isAnyFrameHovered = false;
  for (let frame of frames) {
    // 考慮到 translate 偏移，檢查滑鼠位置
    frame.checkHover(mouseX - moveX, mouseY - moveY);
    frame.display();
    if (frame.isHovered) isAnyFrameHovered = true;
  }
  
  // 根據懸停狀態改變滑鼠游標
  if (isAnyFrameHovered) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
  
  pop();
}

// 點擊事件
function mousePressed() {
  let moveX = map(mouseX, 0, width, 10, -10);
  let moveY = map(mouseY, 0, height, 8, -8);
  for (let frame of frames) {
    frame.click(mouseX - moveX, mouseY - moveY);
  }
}

// 視窗縮放時維持版面比例
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  myIframe.position(width * 0.45, 50);
  myIframe.size(width * 0.5, height - 100);
}

// ==============================
// 膠捲幀 Class 定義 (取代 SeedNode)
// ==============================
class FilmFrame {
  constructor(x, y, title, url, weekNum) {
    this.x = x;
    this.y = y;
    this.title = title;
    this.url = url;
    this.weekNum = weekNum;
    this.baseW = 160; // 每一幀的基礎寬度
    this.baseH = 100; // 每一幀的基礎高度
    this.currentW = this.baseW;
    this.currentH = this.baseH;
    this.isHovered = false;
  }

  // 檢查滑鼠是否懸停在這一幀矩形內
  checkHover(mx, my) {
    this.isHovered = (mx > this.x - this.baseW / 2 && mx < this.x + this.baseW / 2 &&
                      my > this.y - this.baseH / 2 && my < this.y + this.baseH / 2);
  }

  display() {
    push();
    translate(this.x, this.y);

    // 滑鼠懸停的動態效果 (模擬幀被「選中」放大)
    if (this.isHovered) {
      this.currentW = lerp(this.currentW, this.baseW * 1.2, 0.2);
      this.currentH = lerp(this.currentH, this.baseH * 1.2, 0.2);
    } else {
      this.currentW = lerp(this.currentW, this.baseW, 0.1);
      this.currentH = lerp(this.currentH, this.baseH, 0.1);
    }

    // 繪製幀的黑色主體
    fill(0);
    stroke(150, 100, 50, 150); // 微弱的棕色邊框
    strokeWeight(2);
    rectMode(CENTER);
    rect(0, 0, this.currentW, this.currentH, 5); // 圓角矩形

    // 繪製幀內的「靜態畫面」佔位符 (模擬預覽圖)
    fill(40);
    noStroke();
    rect(0, 0, this.currentW * 0.85, this.currentH * 0.8, 2);
    
    // 在預覽框內畫一些簡單的線條或幾何圖形模擬網頁內容
    stroke(80);
    line(-this.currentW*0.3, -10, this.currentW*0.3, -10);
    line(-this.currentW*0.3, 0, this.currentW*0.1, 0);
    rect(-this.currentW*0.2, 15, 10, 10);

    // 每一幀內的視覺美化：利用 For 迴圈畫出像底片顆粒的動態點線
    if (this.isHovered) {
      fill(255, 200, 100, 150); // 選中時發光
      for (let i = 0; i < 5; i++) {
        let dotX = map(i, 0, 4, -this.currentW/2 + 20, this.currentW/2 - 20);
        let dotY = sin(frameCount * 0.1 + i) * 10;
        ellipse(dotX, dotY, 5);
      }
    }

    // 繪製週次與標題文字 (顯示在幀上方)
    noStroke();
    fill(230, 200, 160); // 復古米色
    textAlign(LEFT, CENTER);
    textSize(18);
    // 加上陰影增加層次感
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = 'rgba(255, 200, 100, 0.5)';
    
    // 週次數字
    text(`Week ${this.weekNum}`, this.currentW / 2 + 15, -this.currentH / 4);
    
    // 標題
    fill(255);
    textSize(16);
    text(this.title, this.currentW / 2 + 15, this.currentH / 4);
    
    // 重置陰影
    drawingContext.shadowBlur = 0;

    pop();
  }

  // 點擊觸發 iframe 切換
  click(mx, my) {
    if (this.isHovered) {
      myIframe.attribute('src', this.url);
      // if (clickSound) clickSound.play(); // 播放音效
    }
  }
}

// ==============================
// 繪製彎曲向上生長的膠捲穿孔邊帶 (Vertex, For, Sin, Noise)
// ==============================
function drawCurvedFilmStrips() {
  let stripXOffset = 100; // 邊帶距離中心偏移量
  let holeSize = 12; // 穿孔大小
  let holeSpacing = 25; // 穿孔間距
  let stripW = 30; // 邊帶寬度

  noFill();
  stroke(40); // 深灰色邊帶
  strokeWeight(stripW);
  
  // 利用 For 迴圈計算點，並用 Vertex 繪製彎曲的左邊帶
  beginShape();
  for (let y = height + 50; y > -50; y -= 10) {
    // 利用 sin 函數讓 x 座標產生彎曲偏移
    let x = width * 0.22 - stripXOffset + sin(y * 0.01) * 30;
    curveVertex(x, y);
  }
  endShape();

  // 繪製彎曲的右邊帶 (與左邊帶平行)
  beginShape();
  for (let y = height + 50; y > -50; y -= 10) {
    let x = width * 0.22 - stripXOffset + 2 * stripXOffset + sin(y * 0.01) * 30;
    curveVertex(x, y);
  }
  endShape();

  // 利用 For 迴圈在邊帶上繪製彎曲的穿孔
  fill(15, 10, 5); // 穿孔與背景同色，模擬鏤空
  noStroke();
  rectMode(CENTER);
  for (let y = height + holeSpacing; y > -holeSpacing; y -= holeSpacing) {
    // 模擬由下往上捲動的效果 (加入 frameCount 偏移和取餘數)
    let scrollY = (y - frameCount * 1.5) % (height + holeSpacing * 2);
    if (scrollY < -holeSpacing) scrollY += (height + holeSpacing * 2);
    
    // 計算穿孔的彎曲 x 座標 (與邊帶弧度一致)
    let leftHoleX = width * 0.22 - stripXOffset + sin(scrollY * 0.01) * 30;
    let rightHoleX = width * 0.22 + stripXOffset + sin(scrollY * 0.01) * 30;
    
    // 加上 noise 讓穿孔有輕微的抖動
    let shake = (noise(scrollY * 0.05, frameCount * 0.1) - 0.5) * 5;
    
    // 左邊穿孔
    rect(leftHoleX, scrollY + shake, holeSize, holeSize, 2);
    // 右邊穿孔
    rect(rightHoleX, scrollY + shake, holeSize, holeSize, 2);
  }
}

// ==============================
// 繪製背景裝飾元素 (增強光影復古感)
// ==============================
function drawRetroBackgroundElements() {
  noStroke();
  // 模擬放映機射出的光束，讓大小和透明度隨時間輕微閃爍
  for (let i = 0; i < 5; i++) {
    let flicker = sin(frameCount * 0.1 + i) * 1; // 閃爍偏移量
    fill(255, 250, 220, 2 + flicker); // 微弱暖光
    let w = map(i, 0, 4, 100, 300) + flicker * 10;
    let h = map(i, 0, 4, height, height * 1.5) + flicker * 10;
    ellipse(width * 0.22, height/2, w, h);
  }
  
  // 在膠捲後方加一個大範圍的暖色漸層，增加光源感和深度
  push();
  translate(width * 0.22, height); // 從底部向上發光
  for(let i = 0; i < 100; i++) {
    fill(255, 150, 50, map(i, 0, 99, 5, 0));
    ellipse(0, 0, width/2, height * i * 0.1);
  }
  pop();

  // 加入 faint 的復古雜訊顆粒效果
  fill(20, 10, 0, 5); // 極透明的復古棕
  for (let i = 0; i < 50; i++) {
    let x = random(width * 0.1, width * 0.4);
    let y = random(height);
    ellipse(x, y, 1, 1);
  }
}