# Rocky Babcock 个人主页维护指南

[README](../README.md) · [设计优化路线图](DESIGN_ROADMAP.md) · [协作约定](../AGENT.md) · [本阶段优化手记](EXHIBITION_LOG.md)

日常更新可直接跳到[内容维护](#content)或[发布检查](#release)。设计决策与后续计划见[设计优化路线图](DESIGN_ROADMAP.md)。

## 从启动到进入首页

[main.tsx](../src/main.tsx) 在 React StrictMode 中挂载 [App.tsx](../src/App.tsx)。App 读取设备状态并启动预加载。[GlobalShell](../src/components/layout/GlobalShell.tsx) 把首页可见状态与重播函数传入 [HomePage](../src/pages/HomePage.tsx)。`playing` 时主内容已挂载但被隐藏，`revealing` 时首页在开场下方显现，两阶段均用 `inert` 阻止焦点穿透。`done` 时卸载开场、解除滚动锁，首次进入聚焦 Home，重播后聚焦重播按钮。

| 阶段 | 当前行为 | 调试入口 |
| --- | --- | --- |
| 首次请求 | 生产版在 head 中预载一张匹配画幅的花园底画（竖屏 AVIF，其他 WebP），让它与主样式、入口脚本同时传输。直达 #skills、#contact 或 #elsewhere 时跳过这张图的预载。开场挂载时才以高优先级请求玫瑰，异步加载 Google Fonts 和 Adobe Fonts 样式 | [index.html](../index.html)、[index.css](../src/index.css) |
| 资源就绪 | 读取本地站点数据，并行加载花园与 RB 标志。单图等待上限 3 秒，字体等待上限 1 秒，另设 4 秒保护计时器。图片失败可继续 | [usePreloadAssets](../src/hooks/usePreloadAssets.ts)、[loadImage](../src/utils.ts) |
| 开场 | [时间轴](../src/features/opening/timeline.ts)在 5.15 秒显示 100%，5.35 秒唤醒首页。星盘、签名和纸船落位后解除滚动锁，连续播放约 6.6 秒。超时保护按时间轴的 7.6 秒计算。拖动、主动暂停或页面隐藏时停止计时，保留进度和签名笔画。恢复可见不能解除主动暂停 | [Loader](../src/components/layout/Loader.tsx)、[签名轨迹](../src/components/ceremony/signatureGeometry.ts) |
| 首页显现 | 首页启动文字和按钮的分段入场。开场结束后才挂载自定义光标，移动端不显示光标 | [HomeSection](../src/components/sections/HomeSection.tsx)、[CursorDot](../src/features/cursor/CursorDot.tsx) |

**排查开场时要分开看两套进度。** 预加载钩子返回 `progress` 和 `loadingDone`。Loader 的可见百分比由自身的 `displayProgress` 计算，当前退出逻辑不等待 `loadingDone`。上述时间从开场组件启动算起，无法代表从请求页面到访客能操作的总时长。

- [片头航线](../src/components/ceremony/CeremonyProgress.tsx)和花园下沿共用[纸船](../src/components/ceremony/PaperBoat.tsx)。船位取自同帧的连续值 `crossing`，读数在靠岸前上限为 99%。34% 落笔，82% 露珠受光。改动分幕点时更新 `timeline.ts` 与测试，勿对航线宽度另加过渡。
- 航线覆盖 44 px 高的原生滑杆。触摸或鼠标拖动只临时停表，松手沿用之前的播放状态。聚焦后方向键、Home、End 定位并暂停，空格切换播放，Esc 跳过。切幕时关闭定位，减少动态效果时隐藏滑杆。
- `openingTimeAt` 将百分比映回场次，70% 指向 180 ms 收笔停顿的起点，100% 指向 5.15 秒，给重新播放留出靠岸前的停留。剧场第一次布局保存开场动画，定位时同步修改动画时间和笔画。回归时在落款后退回到 0%，检查花和题字都能回到起点。
- [首屏 HTML](../index.html) 在入口模块到达前先显示 RB 刻度环和可点击的跳过按钮。环上的光点是装饰，减少动态效果时静止。语言取值与[阅读偏好](../src/hooks/useReadingLanguage.tsx)同步。提前跳过时，先借已预载的画稿显示淡色背景，在 DOM 中记录跳过意图。存储受限也有效。[GlobalShell](../src/components/layout/GlobalShell.tsx) 在首次挂载交接 Esc、焦点和状态，移除临时画面。改控件位置需同时检查两处。
- `/?intro=replay` 单次播放，首次挂载用 replaceState 仅移除 intro 参数。有效章节或 `?autostart=1` 优先。若仅需检查中文开场，可用 `/?intro=replay&lang=zh`，这不会改写保存的语言。
- 新会话从 `/` 进入会走完整时间轴。系统设置减少动态效果时，Loader 直接进入 `ARRIVAL`，约 0.9 秒后结束。
- 开场结束（含超时）、点 **Skip intro** 或按 Esc 时，在 `sessionStorage` 写入 `rb_skip_intro=1`。同标签页刷新直接进入首页。**Replay intro** 单次重播，不清除偏好。存储不可用时仍可跳过与重播。
- `/?autostart=1` 初始化时略过 Loader，方便重复检查构图。预加载与首页入场仍会运行。
- [导航](../src/components/layout/Navbar.tsx)和全屏目录共用[播放状态](../src/features/audio/useBackgroundMusic.ts)。新会话不会请求 MP3。跳过开场、展开面板、点击导航和按键都不会自动开启音乐。

[献词](../src/components/ceremony/CeremonyIdentity.tsx) 先于签名显现。英文使用本地正体与斜体 Cormorant，中文独立设置宋体字号及标点悬挂。玫瑰和签名在宽屏分居两侧，宽高比不超过 1.1 时竖排。改 CSS 中的 `--dial-size` 后核对 [sizes](../src/components/ceremony/CeremonyFlower.tsx)。800 × 900 版由 1600 × 1800 原图等比缩出，用 `node --import tsx scripts/rosePrint.ts --check` 校验，省略 --check 重新生成。原图只在浏览器选择它时传输。加载失败则保留原有 PNG 路径，不显示水珠。

[金属外圈](../public/assets/imgs/b612-bezel.svg) 与 [星盘](../src/components/ceremony/CelestialDial.tsx) 同用 444 的坐标系。外圈在交接时隐去，只有原星盘进入花园。远山复用 passages.webp 第一段。水线和进度条都依赖 `--water` 和 `--lift`。改手机端读数位置时一起检查船底倒影和安全区。

签名收笔时，[InkReflection](../src/components/ceremony/InkReflection.tsx) 读取最后一段笔迹的末点和 `.rose-dew` 的中心。窗口变化时重新测量，[弧线](../src/features/opening/reflection.ts) 在两点间插值。水珠中心位于原照片的 (525, 1028)，替换照片后要同步修改锚点的百分比。备用 PNG 没有对应水珠，回退时省略这段反光。

开场退出时，Loader 分别测量 `#home .garden-dial`、`.garden-signature`、`.garden-ferry`。以轨道右端为起点，用纸船框高的 59% 对齐水线。目标或窗口变动时重算，避免旋转手机后重复累加偏移。交接期间首页保持 `inert`，三个目标隐藏但保留布局。姓名以固定字距浮现。`land-crest` 动画结束后才交给首页，避免慢帧时提前消失。调整[动画名称](../src/components/ceremony/ceremony.css)时须同步更新 Loader 的 `onAnimationEnd` 条件。

## 页面与交互

[水彩银河](../public/assets/imgs/milky-way.webp)通过 [`--milky-way`](../src/index.css) 在各章节复用，不加入开场的阻塞预载。[MoonlitSky](../src/components/ceremony/MoonlitSky.tsx) 在联系页提供星云底色与图片加载失败时的星座。[PreludeSky](../src/components/ceremony/PreludeSky.tsx) 在开场单独绘制星点和金尘轨道。[画廊](../src/components/studio/studio.css)和[技能星图](../src/components/skills/observatory.css)只叠加淡色背景，保留原有粒子渲染与交互。

### 导航和滚动

[RB 矢量字标](../public/assets/imgs/rb-monogram.svg)在[浏览器标签](../index.html)独立显示。导航和页脚用[同一轮廓](../src/index.css)作蒙版，从各自的背景色与文字色取色。改文件名时同步更新这两处和[预加载列表](../src/hooks/usePreloadAssets.ts)。调整轮廓时核对 1060 × 794 的宽高比及四芒星中心（横向约 87%，纵向约 10%）。

[导航](../src/components/layout/Navbar.tsx)在字体切换和窗口缩放后重新测量四个按钮，按实际边界移动菱形标记。用键盘或指针预览其他章节时，`aria-current` 仍标识当前章节。字标旁的 Index 在窄屏只显示图案。检查 768、880、996、1120 和 1300 px 两侧的[响应式布局](../src/components/layout/navigation.css)，确认目录仍与视口中心对齐，左右控件有独立的点按区域。

[展览目录](../src/components/layout/Contents.tsx)从[章节表](../src/data/site/chapters.ts)读取顺序、图像与双语题签。桌面点字标旁的 Index，手机点右上角菜单。首次打开时挂载四幅图，关闭时保留画面完成淡出。目录使用原生 `dialog`，打开后锁定底页并聚焦当前章。焦点在章节链接上时，用方向键循环，Enter 打开，数字 1–4 直达。Esc 或关闭按钮将焦点交还菜单按钮。横竖屏切换期间目录保持打开。用 320 × 568、667 × 375 和 1024 × 600 检查[排版](../src/components/layout/contents.css)及底栏。确认不打开目录时，首屏不会额外请求天文台图。

[阅读语言](../src/hooks/useReadingLanguage.tsx)由开场、主导航、目录、信件、音乐控制、作品、技能、联系与社交栏共用。桌面和手机都可以直接从导航切换中英文。同步检查页面标题、文档语言、辅助说明、光标提示及弹窗。姓名与项目专名保持原文。首页格言只显示访客所选的语言。片头右上角提供中文或 EN，切换时笔尖、纸船和时间轴应保持原有播放或暂停状态。暂停超过 8 秒后分别测试继续、跳过、Esc 和重播。减少动态效果时无暂停按钮。

[语言选择顺序](../src/data/site/reading.ts)为链接参数（`?lang=zh`、`?lang=zh-CN` 或 `?lang=en`）、`localStorage` 中的 `rb_reading_language`、同名会话偏好、英文。没有明确选择时一律以英文入场，包括简繁中文系统。打开指定语言的链接不覆盖原有偏好，主动切换才保存。存储受限时可在当前页面切换。回归时从英文偏好打开 `?lang=zh#studio`，读博客、打开技术展签、返回作品、写明信片，再切回英文，确认语言、焦点与草稿均符合预期。

首页只有一个页面。`home`、`studio`、`skills`、`contact` 是 DOM 区块 ID，最后一个对应联系区。联系区内的 `#elsewhere` 可直接打开社交栏，导航仍高亮 Contact。右击或长按目录里的画可以复制章节链接。带这些确切锚点的链接直接进入对应章节，不改写开场偏好。无效锚点走正常入场流程。[章节定位](../src/features/scroll/chapterTravel.ts)从实际位置扣除章节顶边距。距离小于 1.55 个视口时平滑滚动，远距离跳转使用可中断的弧形揭幕。深链、减少动态效果以及不支持远跳动画时直接定位。导航高亮由 [useScrollSpy](../src/features/scroll/useScrollSpy.ts) 在布局变化后重测各章边界，滚动帧只按当前偏移换算各章可见范围，再由 [heroParallax.ts](../src/features/scroll/heroParallax.ts) 结合视口 25% 位置与页面边界判断。

[章节移动](../src/features/scroll/chapterTravel.ts)用同一套输入监听取消花园按钮等待、相邻平滑滚动和长距离视图转场。跳转中反向滚轮、触摸或按键应接管，连续选择两个目标由后一个生效。键盘选择章节后按 Tab 应进入目的章节。核对 .passage-ends 的焦点外框与固定导航保持距离。

进入 Studio 时按区块位置减去 [studio.css](../src/components/studio/studio.css) 中的 `scroll-margin-top` 计算滚动落点，导航高为 76 px，768–1119 px 宽度下为 70 px，更窄时为 64 px。嵌套滚动容器中仅调用 `scrollIntoView` 可能让标题被导航盖住。检查主按钮、下滚星坠、桌面和手机菜单。首页主按钮在白昼用梅紫底，入夜换成浅金底。反光跟随已有的磁吸坐标，指针按下时铭牌下沉。触屏轻点时金线与滚动同时开始，鼠标和键盘保留 220 ms 的起笔。开启减少动态效果时直接定位。用键盘激活主按钮后，焦点落到画廊，可直接按方向键浏览。

[GardenPlate](../src/components/sections/GardenPlate.tsx) 绘制天空刻度、细边框、角花和签名两侧的郁金香。[画框样式](../src/components/sections/garden-plate.css) 在宽度不超过 980 px 或高度不超过 640 px 时收起侧线。[CelestialDial](../src/components/ceremony/CelestialDial.tsx) 的 `crest` 刻度由开场、首页和明信片邮戳共用。调整签名大小时要同时检查窄屏角花与开场笔迹。

首页的湖畔郁金香有三张独立的水彩画稿。文件位于[图片目录](../public/assets/imgs)。画稿和月面均为此版首页生成，已转为 WebP。

| 视口宽高比 | 画稿 | 描金坐标系 |
| --- | --- | --- |
| 小于 0.7 | `garden-estuary-portrait.avif`，回退至 `garden-estuary-portrait.webp` | 852 × 1846 |
| 0.7 至小于 1.4 | `garden-estuary-square.webp` | 1254 × 1254 |
| 1.4 及以上 | `garden-estuary.webp` | 1774 × 887 |

竖版 AVIF 保留 852 × 1846 的坐标与画幅。更换原稿后从同尺寸 WebP 用 Sharp 的 `avif({ quality: 66, effort: 5, chromaSubsampling: '4:4:4' })` 导出，并检查花瓣和金线。浏览器不支持时自行选择 WebP，AVIF 请求出错时移除该 source 重选，再失败时使用原有 JPG。不要额外预载另一份底图。

限速下立即跳过时，先看花园原有的花瓣线稿和底色。插画载入后线条转为浅金，正常动效下 550 ms 完成叠印，减少动态效果直接显示。分别记录跳过后入口解锁与原画解码时刻。

调整分界时同步检查 [HTML 预载](../index.html)、`GardenArtwork` 的 `picture` 和 [描金样式](../src/components/sections/garden.css)。[预载钩子](../src/hooks/usePreloadAssets.ts) 等待页面中实际选中图片的解码结果。新图请求失败时回退到原来的 `home-back.jpg`，同时去掉新画的描金和湖景。换图时要依照新画稿重描 `PetalGilding` 的花脉和露珠。旋转屏幕后应只显示对应画稿的一组花脉。

入场券在鼠标悬停或键盘聚焦时向展厅读取当前画幅。票根复用导览缩图，载入后才让金星退场。测试第三件作品后回到花园，检查票根是否同步更新。拦截缩图检查金星保留。触控首按仍能立即进场。滚动时只调整画层本身，触屏导航用半透明底色，避免整栏持续模糊。夜景开关连续触发或在过渡中滑动时，检查最后一次选择与页面的 `data-moonlit` 一致。

入场券的反光由花园节点上的 `data-transitioning` 驱动。展厅把缩图预载、WebGL 初始化与轨道测量分开管理，准备作品时保留已有手势监听。触屏沿纵向滚动推进，支持滚动时间轴时画框和画面同步放大。精细指针保留 8% 的横移与 1150 ms 的减速。缩放途中对初始偏移和当前位置同步换算。减少动态效果时直接对齐。

[湖面](../src/components/sections/GardenLake.tsx) 在花卉画稿上叠加两幅同构图的水彩。[底画](../src/components/sections/GardenPlate.tsx)首次成功加载后才挂载湖面，避免慢网下与底画争用带宽。底画未到时仍能切换昼夜。若底画失败则沿用原始 JPG，不挂载湖面。`garden-lake-*.webp` 是晨景，`garden-moonrise-*.webp` 是夜景，均提供 1086 × 362 和 2172 × 724 两档。仅在指针进入、聚焦 Moonlight 或切换到夜间时请求夜画。两幅图都不阻塞开场。夜画加载期间或失败时先用压暗的晨景，湖景都不可用时保留底画。更换时检查帆船、圆亭、倒影与 SVG 水光是否对齐。

[湖景样式](../src/components/sections/garden-lake.css) 用渐隐边缘把湖岸接回三张花卉画稿，复用视差坐标让远山移动得更慢。改宽度时同步检查图片 `sizes`。在 568 × 320、844 × 390、1600 × 720 与 2560 × 1080 下复核白帆和主按钮的间隔。最矮的横屏允许底部操作随页面滚入。

姓名和首页导航使用本地 Cormorant Garamond 字体，常规和斜体各一份拉丁字形子集。字体与[授权文件](../public/assets/fonts/Cormorant-OFL.txt)一起维护。检查 `rocky` 下伸的 y 在单行和双行之间切换时是否完整，中文题铭在横屏时是否换行。

[花园来信](../src/components/sections/GardenLetter.tsx)通过 Portal 把原生对话框挂到 body。悬停或键盘聚焦会掀开信封，触摸可直接打开。信件展开的原点根据当前信封的位置计算。开信时花园装饰暂停动画，焦点落到关闭按钮。两种译文占据同一网格位置，按较长一版定高，隐藏的一版不参与朗读。短屏可在信纸内滚动。Esc、关闭按钮或点信纸外侧会把焦点还给信封。选择 Rocky Blog 会在新标签页打开对应语言的博客。若选择「两篇选读」，先关闭信件，再调用 `StudioHandle.openJournal`。画廊按作品 ID 定位封面并沿用选定的语言。关闭详情时回到这张封面。

[八处浮层](../src/components/editions.css)共用直径 44 px 的关闭按钮，内圈与端点随明暗底色变化。关闭图标、可读名称与焦点归还由各组件负责。技能档案仍是非模态，保留星图操作。画册中下方的章节名称来自现有的阅读位置，浏览技术名时临时换成技能提示，读屏只播报提示。窄屏仍可从上方目录查看当前位置。

插画保存在 [editions](../public/assets/imgs/editions/)。开场使用原来的摄影玫瑰。来信打开后才请求扉画和压印火漆，扉画还用于明信片邮票。扉画加载前，在银河上显示内联金线玫瑰。照片到达后叠入原来的构图，减少动态效果时直接切换。图像失败时仍应看得到玫瑰、签名和原有的 RB 火漆。保持两种语言同高、两篇选读可达、签名只画一次。调整桌面扉画时检查月牙与书签有没有相互遮挡。小屏检查玫瑰和题名之间的间距。

[月亮按钮](../src/components/sections/GardenLightSwitch.tsx)切换 [HomePage](../src/pages/HomePage.tsx) 的 `moonlit` 状态。导航、花园和地平线同时换色。重播、打开信件或切换章节不重置，刷新恢复白昼。此状态与音乐和本地时间无关。[GardenPendant](../src/components/sections/GardenPendant.tsx) 用同一张月面图的两层明暗裁出新月，细轨道从背后穿过。进入夜景后换为日轮。支持 View Transitions 的浏览器从按钮中心展开[柔边圆形遮罩](../src/components/sections/garden-light.css)，滚动或调整窗口大小时提前结束。开启减少动态效果或缺少 API 时直接切换。验收时检查正反两次切换、键盘焦点和动画中断后的滚动。

首页的花园、天空刻纹、文字有独立的视差系数，见 [visual.ts](../src/constants/visual.ts)。[滚动计算](../src/features/scroll/heroParallax.ts) 以 0.85 倍视口高度为一段。触屏通过水彩层透明度显露夜色，精细指针设备仍调整饱和度和亮度。前 27% 保持文字清晰，底部操作在 38% 时隐去，54% 时隐藏前景。56% 至 70% 让幕间题签完整显现，92% 时退场。[日落图案](../src/components/sections/GardenHorizon.tsx)在 42% 至 86% 下沉，64% 时圆心接近地平线，93% 时完全隐去。位置与透明度都由同一帧的滚动距离决定。减少动态效果时固定在起始画面。页面隐藏或首页离开可见区后暂停装饰动画。修改滚动时同步检查[导航配色与进度](../src/components/layout/navbarLogic.ts)、正文落点、[返回顶部](../src/components/layout/BackToTopButton.tsx)以及移动菜单关闭后的焦点。

[三幅过场](../src/components/ceremony/ChapterArc.tsx)位于 [HomePage](../src/pages/HomePage.tsx) 相邻章节之间。纸船渡过暮色湖面，行星弧光托起月相盘，信封在云海上合拢。三景共用一幅由 AI 生成并压缩的[纵向三联画](../public/assets/imgs/passages.webp)，替换时保持每景占画高三分之一。两端题签能进入前后章节，也可复制包含当前语言的链接。

[滚动动画](../src/components/ceremony/chapter-arc.css)使用原生视图时间轴。保留 `overflow-x-clip`，改为 `hidden` 后 main 会被视作滚动容器，动画可能停在原地。验证时先顺向再反向滚过三幅画，核对船身、月影和火漆。减少动态效果或浏览器不支持时使用静态刻纹。

[桌面光标](../src/features/cursor/CursorDot.tsx)保留系统指针，刻度环与两点微光在追上指针后停止逐帧更新。检查白昼与夜景的对比度，悬停作品封面与展厅空隙时分别提示查看与拖动。滚动、离开窗口、编辑文字或进入对话框时隐藏装饰。触屏、减少动态效果和强制颜色模式下保留原生操作。

### 背景音乐

- 点导航上的波形播放与暂停。从箭头或书页工具栏的唱片进入[听音室](../src/components/layout/ListeningRoom.tsx)。悬停、按下或键盘聚焦时仅准备面板模块。点开才加载封套，慢网按 Esc 可取消，模块随后到达也不应自行打开。加载后用独立原生对话框置于画册前，按 Esc 只关一层，归还焦点并保留段落。曲目 ID 对应同名方形 WebP 封套。moon、boat、stars 分别为月湖、玫瑰纸船、山顶天文台。封面加载前或失败时保留本曲对应的线刻与环纹。播报区在曲名动画之外，换曲不重建。检查读屏时须同时核对曲名与状态，勿把每一秒的进度播出来。背景光与唱片标签以 data-piece 为准。初访不抓取音频，选择位置只记下起点。左右方向键移动一秒，Shift 加左右键移动十秒，Home 和 End 去两端。按住波形看落点，触屏取消或抬手、鼠标移出、键盘切入和失焦都要收起预览。触控滚动时不要拦截纵向手势。进度只由打开的波形订阅。手机横屏左右分栏，设备锁定媒体音量时改用系统音量键。
- [音频管理](../src/features/audio/audioManager.ts)在同一标签页用 `rb_music_muted`、`rb_music_volume`、`rb_music_track`、`rb_music_repeat` 记住播放选择、音量、曲目标识与单曲循环。默认 35%，列表循环，单击曲名会播放或切换当前曲目的暂停状态。淡入 850 ms，暂停淡出 320 ms。若请求动画帧停滞，352 ms 的计时器也会结束淡出。帧回调和计时器先到的清理另一条路径，重新播放、切歌或立即静音也要同时取消两者。主线程被阻塞时计时器仍可能延后。切曲先同步暂停并卸下旧资源，再请求新曲。选择「播完这首停止」取消单曲循环，当前曲自然结束后暂停并归零，这个选择只用一次且刷新失效。离开页面立即暂停，回来时仅恢复先前开启的音乐。浏览器拦截续播或播放器收到原生暂停时记住静音，刷新不会主动请求。缓冲 3 秒提示可取消，连续 15 秒仍未播放则释放连接。重试时保留选点，换曲清零。回归时需同时测试加载中取消、系统暂停、正常隐藏页面与曲终的 pause → ended 顺序。
- 新曲先处理首尾并测量响度，以现有录音的 −22.8 LUFS 为参考。试听连续跳曲和尾音。只将网页版本放入 `public/assets/audio`。在[曲目表](../src/features/audio/recordings.ts)填写稳定标识、MP3 文件名、时长、双语题名、署名或配器，并在播放器中补充对应题图和纹章。波形取自发布用的文件。将录音解码为 8 kHz 单声道，等分 68 段，计算每段的均方根振幅，用 `round(3 + 29 × RMS / 最大 RMS)` 映射高度。
- 用空会话打开面板，预选 18 秒，确认没有 MP3 请求。点播并确认从所选位置开始。检查快速换曲、拖至结尾自动切曲、单曲循环、页面隐藏与返回、重载和语言切换。检查媒体分段请求、音频错误重试与原生音量限制。

### Studio 作品画廊

[StudioSection](../src/components/studio/StudioSection.tsx) 负责轨道、进入视口、拖拽与详情状态。[studioLoopLogic.ts](../src/components/studio/studioLoopLogic.ts) 计算横向意图、触摸方向、按键动作和动画循环是否继续。

- [画廊样式](../src/components/studio/studio.css) 在左侧排印标题、类别、年份和引言，右侧留给方形纸艺主图。底部的五个小图可以直接切换作品。手机与竖屏平板按目录、作品、标题、翻页的顺序排列。短屏省略引言。切换到 Neural Synthesizer 时检查长标题是否挤压翻页栏。
- 背景和 Skills 共用星空。[纸雕与刻度](../src/components/studio/StudioPlate.tsx)共用方形坐标。每件作品占一站，当前五件相隔 72°。保持刻度挂载，旋转针尖。两盏灯的亮度由各自画作的可见权重决定。反光线只在交界出现，跟随同一条 115° 遮罩。减少动态效果时关闭扫光、玻璃追光和背景视差。
- 拖动时位移与缩放使用同一条平滑曲线，经过中心时斜率为零。拖至半幅时两件纸雕的缩放为 0.925、不透明度为 0.96，中心相距画幅的 6.4%。已完全隐藏的画作跳过重复样式写入，所有坐标仍交给 WebGL。用 `.studio-track` 宽度作步长，`galleryPose` 同步 HTML 和 WebGL 的位移、缩放、透明度和斜向遮罩。`galleryExposure` 从实际位置计算当前作品、针尖角度和反光线。跨过半幅的那一帧才切换标题、缩略图、可点封面和读屏提示。切勿把已排队的终点直接写入标题。若旧封面仍持有焦点，则交给画廊。按 Tab 主动进入其他封面时保留其焦点。
- 聚焦画廊后左右键和翻页按钮沿同方向累加，单幅 760 ms，连按跨幅最长 1300 ms。Home、End 和缩略图走最短路径。聚焦单件封面后方向键直接改选并移动焦点。Enter 打开可见作品。Shift 加滚轮或横向滚动可接管，普通纵向滚轮交给页面。
- 慢拖松手就近停靠，最后 120 ms 内仍沿原方向甩动、末段快于 0.35 px/ms 且距离超过 48 px 时才允许短拖翻页。松手后 260–540 ms 靠稳。同向释放时把最近的指速换算为三次曲线的初始斜率，限制在 0–2.4。反向、停住或取消都从零速收拢。拖到一半切窗，等 250 ms 再松手，详情不能打开。紧接着点封面或聚焦画框按 Enter 都要能打开。长按停住后轨道停止逐帧更新，下一次移动重新唤醒。启用减少动态效果时直接落位。
- [作品目录](../src/components/studio/StudioIndex.tsx)仅在打开后挂载预览和五行按钮，复用底栏的 224 px 纸雕，标出当前行。打开目录或复制链接先对齐当前作品。上下键逐行预览，Home 和 End 直达首末，Enter 选中。宽屏悬浮或聚焦时，先换缩图和引言，停留 180 ms 后请求大图。宽度 ≤ 860 px 或高度 ≤ 550 px 时只显示缩图和技术列表，目录不为隐藏的左页发起大图请求。按 Esc 返回按钮。选中作品后先关闭目录，再交给对应封面并打开详情。关闭详情应能直接看见这件作品。
- 进入预取区后先传当前高清图并补齐五张 224 px 缩图。用 `nextPrint` 选一件相邻作品。主画完成或失败后才自动准备下一幅，浏览器启用 `saveData` 时跳过自动预取。横向意图超过 18 px、选择编号、按方向键或跳转时优先请求目的地。已经完成的作品保持原来的图片元素。快速改变方向时，浏览器可能保留已发出的请求。
- 主画的同幅缩图覆盖在图片和画布上方，主图 load 后等待同一来源的 decode，确认节点仍在、地址未变且有像素，才用 480 ms 淡出缩图。浏览器缺少解码接口或解码承诺被中断时复查已加载像素。减少动态效果时直接切换。若高清图请求失败，保留小图。全部图片失败时，主画与图录预览保留作品专属刻印，底栏和图录的缩图切成 01–05，按钮与可访问名称不变。
- 在触屏上，整组展品与标题随纵向滚动入场。已经停稳的作品移除对角遮罩。横向换幅恢复遮罩，标题顺着实际翻动方向进入。减少动态效果时保持静态。检查 390 × 844、844 × 390 和宽屏分别从第一幅向左回绕，反向拖过半幅，确认画框和选中状态同步。
- [WebGL 图版](../src/components/studio/StudioImageMesh.ts)使用现有图片创建纹理，首个实际绘制的帧后才隐藏原图。素材失败或上下文丢失时还原 HTML 图层，恢复后重绘。每幅使用两个三角形。[着色器](../src/components/studio/shaders.ts)按手势速度微调采样位置，在换幅交界处根据暖色和局部亮度变化强调金边。静止时交界在画外。切勿让 224 px 回退图接管完整纹理。详情另有独立插画与 JPG 备用图。更新纸雕时须同步生成缩略图并执行 `node --import tsx scripts/studioThumbs.ts --check`。
- [详情窗口](../src/components/studio/StudioDetails.tsx) 通过原生 `dialog.showModal()` 隔离背景交互。在同一页面按作品记住段落和段内比例。点播过音乐时工具栏显示唱片，直接暂停或继续。静音初访不显示。首次从封面进入后先聚焦关闭按钮，从技能展签返回时恢复原阅读位置与技术焦点。左右键、前后按钮和横滑切换作品，[纸质画册](../src/components/studio/folio.css) 中部可独立纵向滚动。桌面将封面画作和标题固定在左页，阅读进度显示在工具栏下。宽度不超过 860 px 或视口高度不小于宽度时改为上图下文。悬停或键盘聚焦博客的两篇选读会触发落雨或签名。减少动态效果时保留静态封面。关闭或按 Esc 回到原封面或文字入口。复测时包含 320 × 568 短屏，横滑后立即轻触，切换中英文，再滚到最底部检查外链。
- 在封面点 Paper study 或「纸雕手记」才加载[五篇手记](../src/data/plateStudies.ts)。坐标以 224 × 224 缩图为准，高清图必须保持同一裁切。换图时同步检查引线终点和标记圆心，确保对应文中的实物。脚本失败时显示原有图注，高清图失败保留缩图，两级图片都失败则显示刻印、隐藏引线。翻到下一件时保留手记面，关闭后再打开从封面开始。切换语言应原地更新。
- [双语展签](../src/data/studioStories.ts) 由项目 ID 关联展厅英文引言 `introduction`、双语图注、问题、实现思路与使用体验。中文展厅使用同一篇展签的 `summary` 与 `lead`。未配置展签的项目回退到原描述。项目语言沿用来信或上一次选择，详情翻页保持语言。
- [StudioItem](../src/components/studio/StudioItem.tsx) 先提供普通图片。区块接近视口时启动 GPU 探测，满足非移动 GPU、未开启减少动态效果、tier ≥ 2 且估算 FPS ≥ 30，才尝试启用 [StudioRenderer](../src/components/studio/StudioRenderer.ts)。FPS 缺失时探测器使用 60。判断依据见[设备策略](../src/features/device/deviceCapabilities.ts)与[探测钩子](../src/hooks/useDeviceCapabilities.ts)。
- [StudioImageMesh](../src/components/studio/StudioImageMesh.ts) 按 `currentSrc`、画作的单个 WebP 来源、`src` 的顺序选择纹理，成功后隐藏对应 DOM 图片。画布与普通图片共用方形视窗，原点在其中心。[着色器](../src/components/studio/shaders.ts) 以纹理原始比例居中裁切，匹配 `object-fit: cover`。调整斜向过渡时，同步修改 CSS 遮罩角度（115° 或反向的 −65°）、边缘宽度与着色器的投影，检查切换到一半时两张图交接处的亮度。

- [目录织带](../src/components/studio/ReadingIndex.tsx)使用原生按钮与导航。新段落的 `data-passage`、目标标题及目录需一起更新。切换中英文、横竖屏和前后页，复核同一段落。使用 [readingPlace](../src/features/scroll/readingPlace.ts) 记段内位置，明确选中的目录项即使落在滚动末尾也单独保存。打开目录后按 End → Enter 检查技术栈，按 Esc 退回作品。另测打开目录后按 Esc，应回到织带，再按一次退出详情。
- [作品链接](../src/components/studio/WorkLink.tsx)复制当前站点与路径、语言、稳定作品 ID 和章节锚点。只在首次载入时匹配 `?lang=en&work=rocky-blog#studio` 等[有效组合](../src/features/scroll/workLink.ts)。不传播原有查询参数。关画册清除 work，返回原封面。测试中英文五项互换、未知 ID 和剪贴板拒绝。手动复制时应全选地址，第一次 Esc 退回按钮。

[作品图案](../src/components/studio/ProjectEngraving.tsx) 和[描光动画](../src/components/studio/engraving.css) 用于详情页。展厅只在鼠标悬停时显示轻微玻璃反光。进入时测量一次按钮尺寸，后续用相对按钮的指针坐标更新 CSS 变量。图片与玻璃保持 `pointer-events: none`。拖动、触摸和减少动态效果时停用追光。没有对应线稿的作品仍显示原图。

### 从作品查阅技术

[展厅排版试读](../src/components/studio/StudioDetails.tsx)只作用于当前画册里的导读。Book 和 Airy 切换字号、行宽、行距与留白，中英对读独立开关。两项偏好保留在展厅组件里，换作品、合上画册再开仍然有效，刷新后重置。阅读进度只在工具栏更新，检查切换作品后进度线与书签一致。在 320 和 390 宽从目录跳至选读，取第一段第一个字符的 Range，切换后纵坐标变化应不超过 4 px。切换按钮用 `holdLine` 就地重测书页，翻作品和切换语言仍使用原有的段落书签。限速时先看每幅画自己的线刻图案，再确认完整插画覆盖图案。

Rocky Blog 的文章题目、阅读时长及链接以 [正式博客](https://imrocky.cv/) 的对应语言版本为准。两份导读按 `kind` 配对，目前每种体裁各一篇。增加同体裁新作前须改用独立文章 ID。更新时检查 [选读数据](../src/data/studioProjects.ts)、双语测试和四个原文页面。读者可单独展开译文并直接打开任一版本。项目仓库的路由与线上文章不同，不用它拼接原文链接。

1. [技术匹配](../src/features/skills/projectStack.ts)按英文逗号拆分 `metadata.stack`，忽略大小写和两端空格，完整匹配技能名称。另有两个明确的别名，`React 19` 对应 `React`，`Tailwind` 对应 `Tailwind CSS`。未匹配的条目保留原文。新增别名时同步检查[映射与刻度测试](../src/features/skills/livingOrbitEngine.test.ts)。
2. 从 Rocky Blog 切换到中文，点按带下划线的 React。作品窗口先释放滚动锁，[HomePage](../src/pages/HomePage.tsx) 再请求星图。沿关联项切到 React Three Fiber，点击展签左上方的返回按钮。确认回到中文目录、焦点落在 React，Esc 回到 Rocky Blog 封面。
3. 用新会话拦截 `LivingOrbitStage` 脚本，重复上一步。加载失败时仍应能从文字列表返回作品。正常进入后，关闭展签或另选分类会结束这次跳转。

### Skills 与全局星场

[个人能力](../src/data/practice.ts)覆盖前端、后端、智能体、FDE、AI 工具、计算机基础、语言和金融学。每个方向有独立的中英文介绍、分项、可选作品和技术引用。修改内容时请区分项目事实、个人背景与工作思路。语言分组按本人提供的信息列出三门较熟悉的语言和四门基础语言，不推断等级或证书。

星图同时呈现 55 项工程技术和 121 项 AI 知识。桌面有八个固定图标和 26 个移动位置。手机每轮更换六项，共 28 组。技术条目提供中英文说明和相关项。作品入口由项目元数据的技术名称匹配生成。点选能力说明或总览底部的作品时，先记录触发按钮和滚动位置，关闭后回到原处。

展签的星盘按该技能在同类数据中的位置定向。切换技能时只旋转刻度，图标始终正立。多件作品使用同一技术时，以项目数据的原顺序去重。用 React 检查四件作品，点右侧箭头换作品，点标题进入 Studio。保持作品名称与缩图、返回焦点一致。不要根据 Vector DB 这样的泛称补具体产品。

从 Skill index 可进入[三条阅读路线](../src/features/skills/atlasPaths.ts)各有六站，依次讲解检索应用、训练模型、部署智能体。[阅读控件](../src/components/skills/AtlasReader.tsx)显示进度、前后站与中英文标题。也可以从路线上的任一词条加入该站。点关联技能暂时离开路线，左上返回键应恢复原站。退出从展签加入的路线时回到原词条。校验每条路线的起点、终点、中英文切换与退出后的焦点。

星球使用原有的 [WebM 动画](../public/videos/skills-bg.webm)。查看技术时，星球和关联技术一起移动到正文左侧。检查播放、暂停、离开视口和减少动态效果，确认星球仍与刻度对齐。

[SkillsSection](../src/components/sections/SkillsSection.tsx) 管理分类、悬停和聚焦。[分类栏](../src/components/skills/OrbitNavigation.tsx)支持左右键、Home 和 End，切换后自动将当前分类移入可视区域。在搜索框按 ↓ 可进入第一条结果。结果中用 ↑、↓ 逐项移动，Home、End 直达首末，首项按 ↑ 回输入框。Tab 仍可访问分类与阅读路线。索引页眉使用内联天文台线稿，列表在图标库未到时保留同宽序号。Esc 优先关闭索引，回到星图后依次关闭详情、退出分类。

[桌面刻度](../src/features/skills/orbitGraduations.ts)使用轨道引擎的弧长采样，按显示宽高换算法线方向。每条轨道的刻线合为一个 SVG 路径，尺寸改变时重算。手机使用[独立经线](../src/components/skills/MobileLivingOrbit.tsx)。横移至少 40 px 且大于纵移的 1.4 倍时翻一组。纵向滚动与双指缩放留给浏览器。手动翻页后先保留 12 秒，再恢复自动计时。暂停、减少动效与键盘阅读时可用箭头按钮翻组。[表圈和展签](../src/components/skills/observatory.css)保留标志原色，检查 320 px 宽度下的顶部焦点、最底一行关联项与页面滚动。

花园底图到达后优先请求湖面。主脚本还未挂载就跳过时，解码成功后按 [GardenLake](../src/components/sections/GardenLake.tsx) 的尺寸和候选图提前请求，省流量时跳过该预载。改图需同步 HTML，竖屏网络记录只应有一张白天湖面。湖面就绪且为粗指针、无地址片段、未启用省流量时，低优先级把首件 224 px 缩图直接放进画框和底栏。确认点票、鼠标预览、键盘聚焦、主动导航或进入预取区（向下 145 px、向上 32 px）才装载高清图。点票后即使缩图已经可见也要开始高清请求，避免再等一轮视口回调。复测从票面向下滑回页顶，应无高清请求。技能页的作品入口与能力档案使用单独的 [224 px 缩略图](../public/assets/imgs/studio/thumbs)，替换纸艺图后用 `node --import tsx scripts/studioThumbs.ts` 生成，并用同一命令加 `--check` 校验。展厅与图录预览共用缩图过渡，WebGL 复用同一张高清原图。

直达技能、联系或社交栏时，HTML 与 HomeSection 同时延后花园主图请求。回看至花园下方 520 px 内再准备花园。变更裁切断点时保持 HTML 与 GardenPlate 一致。

索引先于图形模块可用。生产构建把超过 32,768 字符的深色 SVG 单独输出为带内容指纹的资源。唯一结果使用构建阶段生成的 ID 到 URL 映射，高优先级请求同一原稿，无需等待动画模块。改图标后阻断 LivingOrbitStage 脚本，确认检索、唯一结果、打开说明及能力档案仍可用。再延迟放行脚本，核对中文输入焦点、查询词和选中项不丢失。

[搜索框](../src/components/skills/SkillSearch.tsx)随页面加载。索引按钮可见且未打开其他弹窗时，按 `/` 可搜索。在输入框、可编辑区域及输入法组合期间保留原按键。先挂起 SkillCatalogue，在弹窗中输入 linux，再放行。确认文字、焦点和光标仍在原输入框，数据到齐才响应结果选择。搜索词与 All、AI 或 Engineering 的选择只在本页内存中保留。关闭再打开时选中原词，刷新后清空。阻断索引时应能刷新或退出。

直达 `#skills` 时，[入口 HTML](../index.html) 先提供可操作的搜索按钮和唯一的原生对话框。按住主脚本请求，打开搜索并键入一串文字，选择其中两个字符，再放行请求。接管前后 `#atlas-sheet input` 应当是同一元素，保留焦点与选区。关闭后焦点落在正式的搜索按钮。其他入口没有提前展示的按钮。测速要检查 `.atlas-index[open] .atlas-field input:focus`，页面中存在隐藏输入框不能算作可输入。

[搜索索引](../src/features/skills/skillIndex.ts)预先整理名称、ID、中文名和别名。搜索 React，应同时保留 React Three Fiber，按回车进入 React。用「前端 React」交叉查找，用「pyhton」检查单一拼写建议。按一次回车确认更正，再按一次查看词条。分类内没有结果时优先提供跨分类恢复。选中关联词条后按左上角返回，直至回到搜索结果，检查原词、集合与选中行。

[索引结果](../src/components/skills/SkillIndex.tsx)在同一个原生对话框里显示，按[检索逻辑](../src/features/skills/skillIndex.ts)匹配中英文名称、英文缩写、ID 和分类。如果当前分类没有结果，索引会同时检查其他分类与能力档案。按 Enter 或点击提示可保留原词并显示全部匹配，无任何结果时可直接清空重试。输入法选字时保留原生按键。在 All 下检索 Codex、CC、agy 和「日语」，确认会打开对应的能力分项。切换 All、AI、Engineering 时核对技术条目 176、121、55。点击分类标题可进入该组的轨道，Overview 返回能力总览。在中英文两种界面分别输入「反向传播」并按 Enter，确认详情沿用界面语言，再沿相关条目进入 PyTorch。检索语言不改变阅读偏好。分类由条目的集合字段决定，与翻译是否存在无关。中文输入法选字时按 Esc 不应退出索引，结束输入后按 Esc 关闭并归还焦点。输入 `next js` 后按 Enter 进入唯一结果。输入 `React` 后可用向下键进入结果、Tab 选择条目。检查跨分类的 React → React Three Fiber、关闭后焦点和页面滚动恢复。

[行星背景](../src/components/skills/SkillsAtmosphere.tsx)在页面隐藏、离开视口、打开索引或手动暂停时停止播放。减少动态效果或视频失败时展示 [WebP 静帧](../public/videos/skills-still.webp)，来自原片约 2.25 秒。替换视频后同步更新静帧。[样式](../src/components/skills/observatory.css)的 `--canvas-height` 同时控制加载占位、星盘和实际轨道。

| 条件 | 实现与约束 |
| --- | --- |
| ≥ 768 px | [LivingOrbitStage](../src/components/skills/LivingOrbitStage.tsx) 使用[轨道引擎](../src/features/skills/livingOrbitEngine.ts)的三条轨迹。All 模式有 8 个固定主次图标和 26 个移动位置，分类模式每组 11 个。可暂停轨道 |
| < 768 px | [MobileLivingOrbit](../src/components/skills/MobileLivingOrbit.tsx) 单独排列 8 个固定图标和 6 个轮换图标。默认每 4.8 秒换一组，选中分类、键盘聚焦、查看详情、暂停、离屏或减少动态效果时停止轮换 |
| 全局背景 | [ParticleBackground](../src/components/ui/ParticleBackground.tsx) 管理 Canvas 2D、渲染器选择与页面可见性。普通模式 5,500 颗星，Skills 混合值达到 0.86 时切到外围 800 颗星。此判断独立于 Studio 的 GPU 分级 |

在开发者工具中检查 `.particle-background` 的 `data-renderer`、`data-particle-mode`、`data-active-stars`、`data-motion-paused`。开场或花园覆盖全屏、原生对话框打开时，后台 2D 保留静帧，WebGL 按需绘制。打开画册再叠加听音室，先关听音室时星光应继续停留，最后合上画册才恢复。花园本身和片头的星光独立。触屏首次离开满屏花园时，保留星幕静帧到滚动结束，最长 560 ms。跨过 1.5 屏或改变窗口大小立即重判。精细指针和直达章节不等待。减少动态效果或切后台时仍暂停。检查正常动效下页顶两次采样之间没有持续重画，向下滚动再把 Skills 移至视口中央，等过渡完成。导航高亮和星场切换依据不同，切换时刻可以有差异。

[星场计算](../src/features/starfield/starfieldEngine.ts)只包含种子、分布、遮罩、覆盖率和轨迹。校验脚本和轨道测试直接导入计算模块，旧组件保留原导出。只有探测到 WebGL 的浏览器才加载[三维星场](../src/components/ui/WebGLField.tsx)及 Three.js。等待或加载失败时显示 2D 星场。展厅在接近视口、允许动效且 GPU 条件满足时再导入 [StudioRenderer](../src/components/studio/StudioRenderer.ts)。校验时禁用 WebGL，确认首页没有请求这三个分包，再恢复 WebGL 比较两种路径。

### Contact 联系与签名

移动菜单和[页脚邮箱](../src/components/layout/ContactAddress.tsx)共用 [`CONTACT_EMAIL`](../src/data/site/siteData.ts)。地址链接打开邮件应用，独立按钮写入剪贴板。浏览器拒绝写入或不支持时，页面选中邮箱并用 `role="status"` 提示手动复制。检查手机布局时禁用外部字体，确认 320 px 宽度仍能读完地址并点到旁边的复制按钮。

[联系页](../src/components/layout/Footer.tsx)距离视口 160 px 时，[湖畔天文台](../src/components/layout/Observatory.tsx)请求 [1774 × 887 原创生成画](../public/assets/imgs/observatory.webp)。更换底图时同步调整 SVG 窗光、水面反光和星点。画面离开视口或标签页隐藏时停止循环。禁用动画时保留静态构图和[完整签名](../src/components/layout/FooterSignature.tsx)。检查返回顶部时，键盘焦点应落回 Home。滚轮、按键或触摸中断返回时不移动焦点。

[明信片](../src/components/layout/Postcard.tsx)使用原生 dialog，正文上限 180 个 UTF-16 码元。[中英文主题](../src/data/site/correspondence.ts)预先定义。主题预览和邮件链接共用 `draftSubject`，对照预览与链接中解码后的 subject。打开过作品详情后，明信片会提示最近阅读的作品名。仅在访客选择回形针时才追加到邮件主题，浏览其他作品不替换已选的题名，取消后恢复原主题。题名、草稿、阅读位置均只存在当前页面的内存中。正文换行转为 CRLF，主题和正文分别编码后交给 mailto。网站不提供代发接口，也不将正文写入本地存储。关闭和切换语言均保留当前草稿，重新加载后清空。复查时粘贴中文、换行、空格、加号和 &，检查邮件链接，不必发送。没有默认邮件应用时，可分别复制正文和收件地址。拒绝剪贴板权限后，仍可手动复制选中的内容。

[草稿状态](../src/data/site/postcardDraft.ts)区分暂时合上明信片、清空和离开整页。普通关闭后继续写时要回到正文原选区。清空后可跨语言撤销一次，重新编辑、选主题、换题名或关闭会丢弃撤销副本。整页触发 `pagehide` 时同步清空表单和邮件链接。切标签页不清除。勿把正文写入页面地址、历史状态、日志或浏览器存储。回归时需检查后退缓存是否真正命中，以 `pageshow.persisted` 为准。另用拒绝存储的浏览器检查语言切换、刷新和返回。

窄屏验收同时检查 320 × 568 竖屏、568 × 320 和 667 × 375 横屏。选中作品并输入文本后清空，确认撤销按钮、邮件入口、提示与计数可见且不遮挡。短横屏双栏正文在左，收件和交接说明在右。开启系统字号放大和输入法后仍允许滚动，勿通过隐藏溢出裁掉内容。

### 页脚与社交入口

[社交栏](../src/components/layout/SocialColophon.tsx) 直接读取 [social.ts](../src/data/site/social.ts)。GitHub 沿用全站配置，X 沿用旧版 RockyBabcock。其余条目的 `profile` 留空时，地球图标和读屏文字都说明链接前往平台首页。确认个人主页后只需填写完整的 HTTPS 地址，图标会自动切换为箭头。博客跟随当前阅读语言。Fin. 重播开场，指南针只返回首页。

[纸船与玫瑰](../public/assets/imgs/last-voyage.webp) 为本站生成的原创插画。[湖面星图](../src/components/layout/Voyage.tsx) 的灯光、星位和波纹与插画共用 2022 × 778 坐标。左右各五颗星，从左栏到右栏依次对应 `socialGroups` 的两组链接。改变数量时同步调整星图与测试。距视口 560 px 时才请求底图，离屏或后台时暂停波光。底图失败时链接、签名和图例仍可用。

回归时直接打开 `/#elsewhere`，依次用鼠标与 Tab 访问十个平台，核对亮星和目标地址。手机上检查双列不横滚，减少动态效果时保留静态连线。用 Fin. 重播后跳过，检查焦点回到花园的重播按钮。

<a id="content"></a>

## 内容维护

| 要改什么 | 编辑位置 | 容易漏掉的地方 |
| --- | --- | --- |
| 标题、简介与分享信息 | [index.html](../index.html)、[metadata.json](../metadata.json) | HTML 含浏览器标题、描述、Open Graph、Twitter 卡片。同步检查开场的[身份文字](../src/components/ceremony/CeremonyIdentity.tsx)和首页职业表述 |
| 合作状态 | [siteData.ts](../src/data/site/siteData.ts)、[Footer](../src/components/layout/Footer.tsx)、[HomeSection](../src/components/sections/HomeSection.tsx) | 保留现有字段拼写 `availablity_date`。缺省或 `TBD` 显示一般联系文案，其他非空值显示项目合作邀请。首页统一使用 “Get in touch” 跳到页脚，不显示年份 |
| 邮箱、社交与仓库 | [Navbar](../src/components/layout/Navbar.tsx)、[Footer](../src/components/layout/Footer.tsx)、[社交配置](../src/data/site/social.ts) | 在 [siteData.ts](../src/data/site/siteData.ts) 修改 `CONTACT_EMAIL`、`GITHUB_PROFILE` 或 `SITE_REPOSITORY`。其他平台在 `social.ts` 中修改 `profile`。博客按所选语言切换 |
| 花园来信 | [中英文文案和作品 ID](../src/data/site/gardenLetter.ts)、[信笺样式](../src/components/sections/garden-letter.css) | 更换文章时核对两篇文章的标题和顺序、语言及来信中的介绍。修改后复测 320 × 568 的翻阅入口与切换语言前后的纸张高度 |
| 作品 | [studioProjects.ts](../src/data/studioProjects.ts)、[类型](../src/types.ts)、[详情](../src/components/studio/StudioDetails.tsx) | 数组顺序决定编号。标题下方显示年份和摘要，详情读取 `category`、`year`、`roles`、`metadata.stack`、`links` 以及可选的双语 `readings` |
| 技能 | [skills.ts](../src/data/skills.ts)、[关联数据](../src/features/skills/skillRelationships.ts)、[图标表](../src/components/skills/iconResolver.ts) | [聚焦卡片](../src/components/skills/SkillFocusCard.tsx) 读取 `insight`。ID 还关联类别、图标、相邻技能和重点位置 |
| 花园、玫瑰与签名 | [图片目录](../public/assets/imgs)、[开场](../src/components/ceremony)、[页脚](../src/components/layout/Footer.tsx) | 花园保留 WebP/JPG，开场使用 [Mohadeseh Az 的雨后玫瑰摄影](https://unsplash.com/photos/a-single-red-rose-covered-in-water-droplets-o919sDqltcs)，本地文件为 `b612-rose.webp`（1600 × 1800，[Unsplash License](https://unsplash.com/license)）。替换照片时同步校准 `.opening-rose` 的边缘遮罩和水滴反光位置，加载失败时使用原有 `loader-flower.png`。`bun run optimize:flower` 只会覆盖旧版 `loader-flower.webp`。开场与首页共用 [SVG 笔迹](../src/components/ceremony/signatureGeometry.ts) 和 [金色星盘](../src/components/ceremony/CelestialDial.tsx)，页脚有独立笔迹和时序 |

### 添加或替换一个作品

1. 在 [Studio 图片目录](../public/assets/imgs/studio) 准备暗底方形纸艺图（当前 1254 × 1254 WebP）、约 3:4 的竖版插画和备用 JPG。前者用于展厅与底部导航，后者用于目录和画册。分别检查手机上的全图、目录裁切和图片加载失败后的 JPG 回退。
2. 在 [studioStories.ts](../src/data/studioStories.ts) 填写 `object.src`、`object.alt` 和 `object.altZh`。两种语言都应具体描述画面。[画册光线](../src/components/studio/PlateLight.tsx) 按 250 × 335 的画面描绘高光路径。替换图片后复核路径与星芒，在 `studio.css` 的 `data-work` 规则维护环境光与印刷色。
3. 在 `STUDIO_PROJECTS` 使用唯一且稳定的 `id`，填写中短标题、分类、摘要、描述、角色、图片 URL 和宽高。图片路径从 `/assets/imgs/studio/` 开始。前两项图片主动加载，其余可延迟加载。展厅入场后请求全部画作，避免直接跳到末项时留白。
4. 每个链接的文字应准确说明目标。暂无公开地址可省略 `links`，缺少专属链接的四个项目目前只标注 GitHub 个人页。补充演示或源码时分别检查目标页面。
5. [博客配置](../src/data/site/blog.ts) 统一维护 [Rocky Blog](https://imrocky.cv/) 的主域和语言路径。导航、展览目录、作品页、页脚与信末按阅读语言打开 `/` 或 `/en/`。修改 `readings` 时，同步[信件正文](../src/data/site/gardenLetter.ts)与目录。验证两篇文章的四个链接都能打开，并逐篇检查正文语言。部分 `/en/post/` 页面仅切换了导航语言。源码入口单独保留。
6. 用小屏和桌面分别打开首尾项目，检查长标题、关闭按钮、链接是否在裁切区域内。自动测试不核验项目内容或外链归属。

### 更新技能或图标

[AI 知识](../src/data/aiAtlas.ts)为 11 类 × 11 项，[工程工具](../src/data/skills.ts)为 5 类 × 11 项。AI 部分收录学习笔记，项目实际使用的技术由 Studio 的项目数据决定。工程工具的中文说明写在 `insightZh`。英文正文写在 `insight`，中文名与说明写在 `note.label` 和 `note.zh`。每项设置三个不同的关联 ID，常见缩写可加入 `note.aliases`。改动名称、ID 或数量前，核对[标准名称与验证规则](../src/features/skills/validateSkills.ts)、轨道位置、移动端位置、关联 ID、两个验证脚本和[轨道测试](../src/features/skills/livingOrbitEngine.test.ts)。更新 AI 说明时同步核对两种语言。

[SkillsSection](../src/components/sections/SkillsSection.tsx) 常驻，保留导航与星场引用的节点。距离视口 48 px 内、点击 Skills 导航或选择作品里的技术链接时动态导入 [SkillCatalogue](../src/components/sections/SkillCatalogue.ts)。直达 `#skills` 在生产样式表之前预载索引和共享文字。搜索框可以先于文字使用。文字就绪后，直达路径留出 400 ms 再申请轨道，普通滚动不加等待。索引打开期间暂缓发起 LivingOrbitStage，已在下载的模块允许完成。轨道准备时先显示星球静帧，轨道就绪或加载失败后可播放原片。分类、搜索和文字说明都可在轨道失败时使用。索引失败应有刷新入口，从作品进入时还可以回到原项目。加载期间为分类栏预留桌面 58 px、手机 122 px。改行高要复测 `#contact` 是否发生跳动。

[Vite 配置](../vite.config.ts)从 [skillNames](../src/features/skills/skillNames.ts) 提取项目所需的名称和 ID。编辑技能只需维护数据源。生产包根据实际文件名为 `#skills` 添加条件预载，仅包含索引和共享文字。检查自然开场、跳过、直达技能和拦截两个模块的路径。开发服务器不做这两项生产优化。

图标根据注册表中的来源解析。`tech-stack-icons` 固定为 3.7.4，`package.json`、`bun.lock` 和 `package-lock.json` 三处一致。旧版 3.7.1 没有导出 `icons.json`，升级或切换安装环境时需核对该路径。当前分布为 tech-stack-icons 48、SVGL 5、Simple Icons 27、本地 SVG 21、Lucide 75。[TechLogo](../src/components/skills/TechLogo.tsx) 还会调节视觉大小、暗部亮度并为 Kafka 选择深色版本。[Vite](../vite.config.ts) 在 JSON 转换之前按注册表选取包内的深色 SVG，缺少深色图时构建报错。图像以独立的 SVG 数据 URL 呈现，避免相同图案在星图与索引中重复使用时共享渐变 ID。变更后运行 `bun run validate:skills`、`bun run validate:icons` 和生产构建，检查轨道 gzip 大小、176 项的实际显示和深色背景对比。

<a id="release"></a>

## 资源与整段回放

- [生产产物检查](../scripts/checkDelivery.mjs)在一次干净的构建后运行，同时检查 `dist` 与源码中的湖面选图参数。阈值使用十进制 kB。入口脚本限 465 / 158，SkillCatalogue 5 / 2.5，PracticeSpread 102 / 40，听音室 12 / 4.5，纸雕手记 4 / 2，StudioRenderer 12 / 4，技能舞台 450 / 150，Three 模块 750 / 195，斜线两边为原始与 gzip 体积。Linux 原图逐字节核对并检查是否被重复打包。五张作品缩略图各限 18 kB。图片更新后另跑 `node --import tsx scripts/studioThumbs.ts --check`。更换分包方式时先记录相同功能的合计体积，再调整检查。
- 慢网对照用全新会话，390 × 844、DPR 2、150 ms、下行 187500 B/s、上行 93750 B/s。两版使用相同的 gzip 配置并记录外部字体与缓存状态。按导航起点分别计时片头可跳过、主页可操作、技能输入框可见且获得焦点、唯一结果可读、标志解码。直达 `/?lang=zh#skills` 后立即点索引，输入 linux。样本少于五次列出原值。复测不要在后台重新构建同一份 dist，否则换名后的分包会引起 404。
- 连续回放用中文 390 × 844 和英文 1440 × 900，各在同一会话走完全程。片头自然结束 → 三幅过场依次进入各章。进入展厅后先打开手记、跳到技术栈、查看 React、返回。恢复焦点的当刻对话框和技术段落不透明度均为 1，原标签有墨线。再查 Linux，关闭索引，从联系区写含 `+ &` 的中英草稿，勾选作品，检查邮件链接编码，不发送。Esc 后检查写信按钮焦点，经过社交栏回顶。全程未选择播放时应无 MP3 请求。记录截图以外还要看连续帧，分别记录页面偏移、焦点与错误。
- 若运行环境不允许 tsx 命令行创建管道，并明确报告 EPERM，可用 `node --import tsx scripts/validateSkills.ts` 与 `node --import tsx scripts/validateIcons.ts`，再用 `node --import tsx --test src/features/skills/livingOrbitEngine.test.ts src/features/scroll/performanceOptimization.test.ts src/features/audio/audioManager.test.ts`。通过后运行 `node node_modules/vite/bin/vite.js build`。仍需类型与产物检查。标准发布命令保持如下。

## 发布检查

用 Bun 1.4.4 和 Node.js，版本说明见 [README](../README.md)。在仓库根目录依次运行以下命令。

```bash
bun --version
bun install --frozen-lockfile
bun run test
bun run lint
bun run build
bun run check:delivery
bun run preview
```

`test` 包含两项数据验证和三组 Node 测试。`lint` 执行 TypeScript 类型检查。`build` 先运行 Skills 验证，接着生成 Vite 静态文件。成功构建仍需单独执行图标验证与测试，完整的 `test` 已包含这些步骤。

- 本地开发默认端口 3000，预览使用终端打印的地址。发布目录为 `dist/`，静态资源使用站点根路径。[vercel.json](../vercel.json) 将请求重写到 `/index.html`。若部署到子目录，先处理绝对资源路径。
- 在预览和部署后分别检查首页、`/assets/imgs/rb-monogram.svg`、三张 `garden-estuary*.webp` 和 `garden-luna.webp`、`/videos/skills-bg.webm` 和音频。确认响应内容类型正确，避免把回退 HTML 的 200 响应当作资源加载成功。
- 桌面 1440 × 900、平板 768 × 1024、手机 390 × 844 和短屏 320 × 568 至少各走一遍首页、作品详情、技能聚焦、联系与返回顶部。记录正常和减少动态效果、WebGL 和 2D、字体正常和回退时的差异。
- 发布前核对控制台、资源失败、链接目的地、页面标题与分享图。记录已知问题和预期变化，按[路线图验收表](DESIGN_ROADMAP.md#review)对照。
