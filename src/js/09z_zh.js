/* =====================================================================
   中文（廣東話）— tercer idioma (LANG='zh'). Caracteres tradicionales, como en San Francisco.
   Las instrucciones van en chino escrito estándar (se lee en cantonés); el vocabulario es de Hong Kong/Cantón
   (雪櫃, 梳化, 枱, 波波池…) y los bocadillos de los mozos son coloquiales (嘩！, 搞掂！).
   Va aquí, después de todos los catálogos, y solo añade el campo zh / el tercer elemento de S.
   ===================================================================== */
const ZH_S={
  title_sub:'搬屋學面積同乘數', m_1p:'1 人遊戲', m_coop:'2 人 · 同一個鍵盤', m_race:'網上比賽', m_fame:'名人堂',
  how:'把有記號的傢俬搬走，計出每件佔多少格，再把所有東西塞進貨車。',
  foot:'點擊開始遊戲 · Esc = 暫停 · 網上模式需要 claude.ai 帳戶', foot_web:'點擊開始遊戲 · Esc = 暫停 · 進度儲存在這個瀏覽器',
  crew_t:'你的搬運隊', skin:'膚色', hair:'髮型', hairc:'髮色', outfit:'衣服', acc:'配件', player:'玩家 {n}', continue:'繼續', back:'返回', random:'隨機',
  levels_t:'選擇車輛', level:'關卡', house_rand:'驚喜屋', floors_n:'{n} 層', floors_1:'1 層', houses_t:'第 {n} 關 · 選擇一間屋', basement:'有地庫',
  hud_furn:'傢俬', hud_used:'已放', cells:'格', errors:'錯誤', menu:'選單', pause:'暫停', rotate:'轉動 ⟳',
  resume:'繼續', controls:'操作方法', music_on:'音樂：開', music_off:'音樂：關', lang_btn:'語言：中文', restart:'重新開始這一關', quit:'返回選單',
  f_name:'名字', f_score:'分數', f_time:'時間', f_mode:'模式', r_cells:'已填滿的格', next:'下一個', retry:'再玩一次', newrec:'儲存你的分數',
  ini_help:'用 ▲ ▼ 和 ◀ ▶ 輸入英文字母縮寫（或直接打字）。按 Enter 儲存。', save:'儲存',
  fame_shared:'全班的紀錄（共用）。', fame_local:'紀錄儲存在這個瀏覽器。', fame_empty:'這裏還沒有人。做第一個吧！',
  race_t:'搬屋比賽', your_name:'你的名字', create_room:'開房', or:'或', join:'加入', room_code:'房間號碼（分享給對手）：', start:'開始！',
  guest_wait:'等開房的人按「開始」……', net_none:'網上模式要在 claude.ai 用你的帳戶打開。現在可以先在這部電腦玩。',
  net_in:'分享號碼。你們會搬同一間屋：最快完成的人贏。', net_out:'開一間房，或輸入別人給你的號碼。', net_conn:'連接中……', net_fail:'加入不了房間，請再試。',
  net_code:'號碼有 4 個字母或數字。', net_wait:'等對手……', you:'你', host:'房主', guest:'客人',
  q_cells:'它佔多少格？', q_size:'大小是 {w} × {h}', q_shape:'{s} 形', q_good:'答對了！{w} × {h} = {n}', q_goodsh:'答對了！{sum} = {n}',
  h_rows1:'看看格仔：一共有 {h} {fil}。每一行有多少格？', h_rows2:'{h} {fil}，每行 {w} 格：{sum}', fila:'行', filas:'行',
  h_sh1:'把它分成長方形（看顏色），再把面積加起來。', h_sh2:'{parts} → {sum}',
  q_truck:'一共放得下多少格？', q_box:'貨箱大小是 {w} × {h}', q_box2:'車頭 {a}，拖卡 {b}', q_truckgood:'對了！{eq}',
  h_t2:'分開計：{a} = {x}，{b} = {y}', h_t3:'{x} + {y} = ?', q_free:'傢俬佔了 {u} 格。還有多少格是空的？', q_allin:'全部放好了！',
  q_has:'車有 {w} × {h} = {n} 格', h_free1:'數一數貨車裏的空格。',
  t_level:'第 {n} 關 · {house}', t_tap:'點一件有記號的傢俬，或者點一個搬運工（再用方向鍵）', t_stays:'{name}：這件要留在屋裏',
  t_cells:'{name}：{w} × {h} = {n} {c}', t_drag:'把傢俬拖進貨車。點一下可以轉動。', t_norot:'這裏沒有位置轉動', t_noroom:'放不下：撞到其他東西',
  t_perfect:'完美！一格都沒有剩！', t_tapfirst:'先點一件傢俬', t_nobody:'沒有人有空幫手', t_dismiss:'幫手們：休息一下！',
  t_need:'這件好重：要 {n} 個人搬。按 {k} 叫人幫手。', t_busy:'已經有人在搬這件', t_ctrl:'你在控制這個搬運工', t_rival_gone:'你的對手離開了房間。', t_lost:'和房間斷了線',
  b_uf:'嘩！', b_go:'出發！', b_heavy:'好重呀！', b_help:'幫手呀！（{n}）', b_coming:'嚟緊！', b_truck:'搬上車！', b_achis:'乞嚏！', b_woof:'汪汪！', b_plof:'噗！',
  b_prr:'嘟——！', b_nam:'啊嗚！', b_cuac:'呱！搬屋囉！', b_bip:'嗶嗶噗！', b_buu:'咪嘈醒我！', b_boing:'彈彈！', b_oink:'嚄嚄！', b_ok:'搞掂！', b_wow:'好嘢！',
  b_kiki:'喔喔喔！', b_bubble:'咕嚕！', b_shine:'閃閃！',
  w_title:'搬屋完成！', w_final:'搬屋傳奇！', w_finalcheer:'你塞滿了超級貨車連拖卡：120 格，一格都沒有多、一格都沒有少！你的隊友把你抬起來慶祝。',
  r_win:'你贏了！', r_lose:'{n} 贏了', r_first:'你第一個完成！', r_vs:'你 {a} · {n} {b}', r_still:'{n} 還在{ph}……',
  ph_load:'搬傢俬', ph_place:'放上車', ph_arrive:'來緊', ph_room:'在房間', ph_done:'完成了！', back_room:'返回房間',
  fl_b:'地庫', fl_g:'地下', fl_u:'一樓', fl_u2:'二樓',
  hb_house:'<kbd>點擊</kbd> 傢俬：隊員會搬 · <kbd>↑↓←→</kbd> 移動 · <kbd>Space</kbd> 拿起／放下 · <kbd>Ctrl</kbd> 叫幫手 · <kbd>Tab</kbd> 換人',
  hb_coop:'玩家1：<kbd>↑↓←→</kbd> <kbd>Space</kbd> <kbd>Ctrl</kbd> · 玩家2：<kbd>WASD</kbd> <kbd>Q</kbd> <kbd>E</kbd>',
  hb_pack:'滑鼠：拖動，點一下轉動 · 鍵盤：<kbd>↑↓←→</kbd> 移動手，<kbd>Space</kbd> 拿起／放下，<kbd>R</kbd> 或 <kbd>Ctrl</kbd> 轉動',
  hb_packcoop:'玩家1：<kbd>↑↓←→</kbd> <kbd>Space</kbd> 拿 · <kbd>Ctrl</kbd> 轉 · 玩家2：<kbd>WASD</kbd> <kbd>Q</kbd> 拿 · <kbd>E</kbd> 轉',
  c_house:'在屋裏', c_pack:'在貨車', c_any:'任何時候', c_click:'點擊有記號的傢俬', c_clickd:'回答面積問題，隊員就會把它搬走', c_mover:'點擊搬運工', c_moverd:'由你控制',
  c_p1:'玩家1：↑ ↓ ← →', c_p1d:'移動 · Space 在貨車旁拿起／放下 · Ctrl 叫幫手 · X 叫幫手休息', c_p2:'玩家2：W A S D', c_p2d:'移動 · Q 拿起／放下 · E 叫幫手',
  c_big:'大件傢俬', c_bigd:'要 2 或 3 個人：叫幫手，再在傢俬旁邊按拿起', c_stairs:'樓梯', c_stairsd:'走上樓梯就會轉層。下面的分頁可以換看哪一層。',
  c_drag:'拖動', c_dragd:'把傢俬拖進貨車。點一下或按 R 轉動。', c_kb:'鍵盤', c_kbd:'玩家1 方向鍵 + Space（拿／放）+ Ctrl（轉）。玩家2 WASD + Q + E。',
  c_esc:'Esc', c_escd:'暫停／返回', c_tab:'Tab · F', c_tabd:'換搬運工 · 換層', c_menu:'選單', c_menud:'方向鍵移動，Enter 或 Space 選擇，Esc 返回', c_num:'1 2 3 4', c_numd:'回答問題',
  mode_1p:'1人', mode_coop:'2人', mode_race:'網上', st_shape:'L', logo:'塞得落！',
  login_t:'邊個玩？', login_help:'輸入你的 3 個英文字母。你的進度和分數會用它們儲存（下次可以繼續玩）。',
  login_new:'你好，{ini}！由第 1 關開始。', login_back:'歡迎回來，{ini}！已開 {n} 關 · {p} 分。', login_team:'輸入你們隊的 3 個字母。',
  locked:'🔒 完成第 {n} 關的 3 間屋', houses_info:'已完成：{d}/10 間 · 完成 3 間就開下一關', houses_info_ok:'已完成：{d}/10 間 · 下一關已開！',
  unlocked:'第 {n} 關開了！', next_house:'另一間屋', next_level:'下一關',
  autosaved_cls:'已為 {ini} 儲存：{total} 分 · 全班第 {r} 名', save_fail:'這個瀏覽器儲存不了（無痕模式或空間不夠？）',
  login_cls:'班別代碼（如果有）', cls_bad:'班別代碼有 4 個字母。', my_class:'我的班', cls_none:'還未加入任何一班。', cls_in:'在 {c} 班。',
  cls_code_lab:'班別代碼：', cls_join:'加入', cls_joined:'好了！你現在在 {c} 班。', cls_send:'交我的進度',
  cls_send_help:'會下載一個有你進度的檔案：把它上載到老師指定的 Google Classroom 功課。按「載入」可以在另一部電腦取回你的進度。',
  cls_load:'載入', cls_sent:'檔案已下載。現在在 Classroom 交功課吧！', cls_loaded:'進度已載入。', cls_loaded_other:'檔案已載入，但它屬於另一個玩家或另一班。',
  file_bad:'這不是「塞得落！」的檔案。', file_tamper:'這個檔案被人手改過，不能載入。', fame_cls:'{c} 班', fame_all:'所有人', fame_nocls:'沒有班',
  t_login_note:'選擇你的帳戶，輸入密碼。', t_none:'這部電腦還沒有老師帳戶。', t_who:'帳戶', t_pw:'密碼', t_pw2:'再輸入一次密碼', t_name:'你的名字',
  t_new:'建立老師帳戶', t_forgot:'我忘記了密碼', t_forgot_note:'選擇你的帳戶，輸入新密碼。', t_adult:'要繼續，請計：{q} =', t_adult_bad:'不對，再試一次。',
  t_pw_short:'密碼最少要 4 個字元。', t_pw_diff:'兩次密碼不一樣。', t_create:'建立帳戶', t_save:'儲存', t_welcome:'歡迎，{n}！先建立你的第一班。', t_pw_reset:'密碼已更改，現在可以登入。',
  t_no_crypto:'這個瀏覽器不能安全地儲存密碼。請用 Chrome 打開。', t_hello:'你好，{n}', t_admin:'管理員', t_logout:'登出',
  t_help:'1. 建立一班，把 4 個字母的代碼給學生。2. 學生用自己的 3 個字母和這個代碼登入；玩完後在「我的班」按「交我的進度」，把檔案上載到 Google Classroom。3. 下載這些檔案，在這裏載入（可以一次揀幾個）。',
  t_classes:'我的班', t_allclasses:'所有班別', t_cls_name:'班別', t_cls_ph:'班名（例如：三年級甲班）', t_cls_new:'建立班別', t_cls_code:'代碼', t_cls_n:'學生', t_cls_owner:'老師',
  t_cls_made:'已建立「{n}」，代碼：{c}', t_cls_gone:'{c} 班已刪除（學生資料保留）。', t_no_cls:'你還沒有班別。在下面建立一個。', t_no_cls_adm:'這部電腦沒有班別。',
  t_students:'學生', t_filter_all:'全部', t_load:'載入學生檔案', t_csv:'下載 CSV', t_backup:'備份', t_loaded:'已載入學生：{n}。', t_tamper_n:'人手改過的檔案（不載入）：{n}。',
  t_bad_n:'不是遊戲的檔案：{n}。', t_no_students:'這裏還沒有學生。載入他們的檔案。', t_area:'面積 ✓', t_shape:'L 和 T ✓', t_truck:'貨車 ✓', t_free:'空格 ✓',
  t_last:'最後一次', t_games:'局數', t_minutes:'分鐘', t_pct_note:'✓ = 第一次就答對的問題：長方形面積、L 和 T 形、貨車容量。', t_teachers:'老師帳戶', t_teacher_gone:'已刪除 {n} 的帳戶。',
  autosaved:'已為 {ini} 儲存：{total} 分 · 第 {r} 名', teacher:'老師', teacher_t:'老師面板', close:'關閉', pass:'密碼', enter:'登入', bad_pass:'密碼錯誤',
  teacher_help:'刪除不適當的名字。刪除後，那個玩家的進度也會一併刪除。', del:'刪除', del_sure:'確定？再按一次', deleted:'已刪除 {ini}',
  unlock_all_on:'所有關卡已開（這次）：是', unlock_all_off:'開放所有關卡來測試（這次）', f_total:'分數', f_levels:'關卡', f_stars:'星星', f_bestlv:'最好的一關',
  fame_rules:'你的分數 = 每一關最好成績的總和。每一關都玩，排名就會上升！', r_broken:'打爛的東西', skip:'跳過',
  ini_pts:'第 {n} 關 +{s} 分。是誰的？', saved_total:'{ini}：總共 {total} 分 · 第 {r} 名', saved_same:'你在第 {n} 關的最佳成績仍然是 {b}。{ini} 總分：{total}',
  fragile:'易碎', b_wobble:'搖緊呀！按 Space 或點擊！', b_saved:'呼，救返！', b_crack:'喀！', b_crash:'乒乓！', b_careful:'小心牆壁！', t_broken:'{name} 爛了：−{p} 分',
  b_voy:'我來幫手！', b_behind:'行去貨車後面！', t_allhelp:'已經有 {n} 個幫手跟着你（按 X 叫他們休息）', t_queued:'已經排了隊：有 {n} 個搬運工有空就會去搬',
  q_rare:'★ 古怪之處：{r}', q_frag:'易碎：搖動時按 Space 或點擊它。撞 3 次就會爛（−250 分）。', c_frag:'易碎物品', c_fragd:'搖動時按 Space 或點擊它。不要撞牆。撞 3 次 = 爛（−250 分）。',
  c_truck:'貨車', c_truckd:'不能穿過貨車：要在車尾放下東西。',
};
for(const [k,v] of Object.entries(ZH_S)) if(S[k]) S[k][2]=v;

const ZH_ITEMS={caja:'紙箱',cajas:'一堆紙箱',contenedor:'木箱',planta:'盆栽',lampara:'燈',taburete:'凳',mesita:'床頭櫃',nevera:'雪櫃',estanteria:'書櫃',banco:'長凳',tv:'電視櫃',alfombra:'捲起的地氈',
  sillon:'單人梳化',lavadora:'洗衣機',mesaredonda:'圓枱',sofa:'梳化',mesa:'枱',escritorio:'書枱',banera:'浴缸',cama:'床',camagrande:'雙人床',armario:'衣櫃',piano:'鋼琴',
  reloj:'落地鐘',maquinacoser:'衣車',rascador:'貓爬架（上面睡着一隻貓）',mecedora:'搖椅',cinta:'跑步機',pesas:'舉重椅',mancuernas:'啞鈴架',saco:'沙包',bici:'健身單車',ringboxeo:'拳擊擂台',
  labmesa:'放滿古怪藥水的實驗枱',tanque:'裝着大腦的玻璃缸',robot:'機械人助手',pizarra:'黑板',acuario:'水族箱',tanquetiburon:'鯊魚缸',surf:'滑浪板',pecera:'金魚缸',
  carnivora:'食蟲植物',cactus:'仙人掌',macetero:'花槽',invernadero:'流動溫室',arbolmaceta:'盆栽樹',trono:'王座',cofre:'寶箱',armadura:'盔甲',alfombraroja:'皇家地氈',camadosel:'四柱床',
  pelucas:'彩虹假髮收藏',tocador:'有燈泡的梳妝枱',altavoz:'巨型喇叭',discoball:'的士高燈球',mesadj:'DJ 枱',escenario:'舞台',caballo:'馬',balapaja:'禾草捆',gallinero:'雞籠',cerdo:'小豬',
  tractor:'迷你拖拉機',elefante:'大笨象',jaulaperro:'大狗籠',canon:'真人炮彈',monociclo:'單輪車',camaelastica:'彈床',consola:'復古遊戲機連電視',recreativa:'街機',sillagamer:'電競椅',
  puf:'懶人梳化',cajajuguetes:'玩具箱',balancin:'搖搖木馬',casamunecas:'公仔屋',peluche:'巨型泰迪熊',piscinabolas:'波波池',castillohinchable:'充氣城堡',jacuzzi:'按摩池',
  camilla:'按摩床',sauna:'流動桑拿',bonsai:'盆景',canonpirata:'海盜大炮',barcobotella:'樽中船',loro:'籠中鸚鵡',timon:'船舵',bote:'划艇',cohete:'火箭',traje:'太空衣',
  telescopio:'望遠鏡',satelite:'衛星天線',meteorito:'隕石',bateria:'爵士鼓',arpa:'豎琴',guitarras:'結他收藏',organo:'陰森風琴',hornopizza:'薄餅焗爐',neveragig:'巨型雪櫃',
  ollas:'爐頭連煲',ataud:'棺材',candelabro:'燭台',murcielagos:'蝙蝠籠',caldero:'冒泡大鍋',bolacristal:'水晶球',escobas:'飛天掃帚',pociones:'藥水架',sombrero:'巨型巫師帽',
  fosil:'化石',huevo:'恐龍蛋',casetaperro:'狗屋',camaperro:'狗床',huesos:'一箱骨頭',cuadro:'名畫家的畫',jarron:'中國瓷花瓶',cristaleria:'一箱水晶杯',espejo:'古董鏡',
  lamparaarana:'水晶吊燈',vajilla:'太婆的瓷器'};
for(const e of CAT) if(e.n&&ZH_ITEMS[e.id]) e.n.zh=ZH_ITEMS[e.id];

const ZH_RARE={caballo:'會在你最意想不到的時候拉便便',elefante:'一抬起牠就會叫',jaulaperro:'大狗會向每個經過的人吠',carnivora:'會咬靠近的人',tanque:'大腦還在思考',
  tanquetiburon:'鯊魚的心情很差',acuario:'你一跑，魚就會暈浪',robot:'不停地說「嗶嗶噗」',pelucas:'七頂七種顏色的假髮',trono:'只限皇室屁股',loro:'你說甚麼牠都會學',
  ataud:'伯爵正在裏面午睡',caldero:'魔法師的湯咕嚕咕嚕響',bolacristal:'它預言你會全部答對',discoball:'沒有派對也會閃',recreativa:'婆婆保持着最高分',
  castillohinchable:'應該先放氣……還是不用？',piscinabolas:'一萬個彩色波波！',cohete:'倒數已經關掉（希望吧）',meteorito:'還是暖暖的',huevo:'它剛剛是不是動了？',
  cerdo:'不肯沖涼',gallinero:'六隻八卦的母雞',cofre:'裝滿朱古力金幣',armadura:'裏面有人嗎？',murcielagos:'牠們倒吊着睡覺',sombrero:'有時會跳出一隻兔仔',peluche:'比你還要重',
  canon:'用來發射馬戲團明星',camaelastica:'沒有人忍得住不跳',jacuzzi:'水還是熱的',ringboxeo:'羽量級冠軍的擂台',pizarra:'有人寫了 6 × 7 = 42',rascador:'隻貓不肯落來',
  tractor:'有陣農場味',sauna:'還在冒蒸氣',invernadero:'種了巨型番茄',escenario:'有搖滾巨星的射燈',mesadj:'唱片還在轉',telescopio:'對準了鄰居的屋',traje:'有陣太空味',
  fosil:'有六千五百萬歲',organo:'只會彈陰森的曲',hornopizza:'裏面還有一塊薄餅',neveragig:'放得下一整隻牛',candelabro:'蠟燭永遠不會熄',escobas:'一直想飛走',
  cuadro:'比整間屋還值錢',jarron:'有五百年歷史',lamparaarana:'二百粒叮噹響的水晶',vajilla:'從來沒有人用過'};
for(const [id,v] of Object.entries(ZH_RARE)) if(RARE[id]) RARE[id].zh=v;

const ZH_TENANTS={abuela:'Lola 婆婆',gym:'肌肉 Max',lab:'試管博士',acuario:'潛水員 Marina',botanica:'葉綠素先生',realeza:'班治圖一世國王',pop:'DJ 亮片',granja:'農夫 Rosie',
  circo:'偉大的龐比尼',gamer:'Pixel_Pro',juguetes:'玩具爺爺',spa:'禪意 Zoe',pirata:'木腳船長',astro:'Luna 指揮官',musico:'音符大師',chef:'胡椒大廚',vampiro:'尖牙伯爵',
  mago:'閃閃魔法師',dino:'化石教授',perros:'汪汪太太'};
for(const th of THEMES) th.t.zh=ZH_TENANTS[th.id]||th.t.en;
[['小屋','套房','露營車','單位','小木屋'],['屋','木屋','閣樓','燈塔','樹屋'],['別墅','兩層高的屋','風車屋','湖邊屋','頂層豪宅'],['大宅','城堡','宮殿','秘密基地','博物館']]
  .forEach((row,i)=>row.forEach((z,j)=>{ if(KINDS[i]&&KINDS[i][j]) KINDS[i][j].zh=z; }));
['客貨車','大客貨車','小貨車','貨車','大貨車','拖頭車','超級貨車','超級貨車連拖卡'].forEach((z,i)=>{ if(LEVELS[i]) LEVELS[i].vn.zh=z; });
['短髮','曲髮','馬尾','髻','刺蝟頭','長髮','陸軍裝','孖辮'].forEach((z,i)=>{ if(HAIRS[i]) HAIRS[i].zh=z; });
['無','鴨舌帽','安全帽','眼鏡','耳筒','冷帽','頭巾','花'].forEach((z,i)=>{ if(ACCS[i]) ACCS[i].zh=z; });
Object.assign(SHAPE_STYLES.sofaL,{zh:'{s} 形轉角梳化'}); Object.assign(SHAPE_STYLES.lab,{zh:'{s} 形實驗枱'}); Object.assign(SHAPE_STYLES.kitchen,{zh:'{s} 形廚櫃'});
Object.assign(SHAPE_STYLES.pool,{zh:'{s} 形充氣水池'}); Object.assign(SHAPE_STYLES.dino,{zh:'恐龍骨架'}); Object.assign(SHAPE_STYLES.deskL,{zh:'{s} 形電競枱'});
Object.assign(SHAPE_STYLES.hedge,{zh:'{s} 形盆栽樹籬'}); Object.assign(SHAPE_STYLES.train,{zh:'玩具火車軌'}); Object.assign(SHAPE_STYLES.shelfL,{zh:'{s} 形書櫃'}); Object.assign(SHAPE_STYLES.crateL,{zh:'{s} 形紙箱堆'});
CHEERS.zh=['一格都沒有放錯！','你的隊伍好犀利！','冠軍級乘數！','你是傢俬界的俄羅斯方塊大師！','貨車開心到響號！','特快搬屋！','面積：搞掂！','搬運工都想要你的簽名！'];
