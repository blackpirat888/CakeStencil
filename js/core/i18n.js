/*! CakeStencil · RU / EN dictionary + DOM binder · MIT · Colibri Labs */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSI18n = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var D = {
    ru: {
      'k.topPh': 'Анна', 'k.botPh': '14 · 02 · 2027',
      'k.demo': 'Демо-надпись', 'k.clearText': 'Очистить текст',
      'c.stampTitle': 'Картинка / штамп на прянике', 'c.stampScale': 'Размер картинки, %', 'c.qtyNoText': 'Количество пряников (без текста)',
      'c.uploadImg': 'Свой логотип или рисунок', 'c.removeImg': 'Убрать свою картинку',
      'k.stampTitle': 'Готовая картинка на торт (1:1)', 'k.stampSize': 'Размер картинки, мм', 'k.stampOff': 'Смещение картинки, мм',
      'stamp.none': 'Без рис.', 'stamp.heart': 'Сердце', 'stamp.crown': 'Корона', 'stamp.rings': 'Кольца',
      'stamp.bow': 'Бантик', 'stamp.bear': 'Мишка', 'stamp.star': 'Звезда', 'stamp.flower': 'Цветок',
      'stamp.butterfly': 'Бабочка', 'stamp.candle': 'Свеча', 'stamp.cupcake': 'Капкейк', 'stamp.snowflake': 'Снежинка',
      'page.title.studio': 'CakeStencil Web Studio — трафареты для пряников и тортов 1:1 онлайн',
      'page.title.guide': 'Пересчёт форм для торта: таблицы 16–26 см, квадратные противни, бенто · CakeStencil',
      'page.title.legal': 'Политика конфиденциальности и условия · CakeStencil и Cake & Cookie Stencil Pro',
      'page.title.proof': 'Согласование надписей · CakeStencil',
      'u.mm': 'мм', 'u.cm': 'см',
      'nav.studio': 'Студия', 'nav.guide': 'Гид по формам', 'nav.app': 'Приложение', 'nav.legal': 'Конфиденциальность',
      'ui.theme': 'Тема', 'ui.themeDark': 'Тёмная тема', 'ui.themeLight': 'Светлая тема', 'ui.lang': 'Язык',
      'hero.kicker': 'CakeStencil Web Studio · бесплатно · без регистрации',
      'hero.title': 'Трафареты для пряников и тортов в масштабе 1:1 — прямо в браузере',
      'hero.lead': 'Именные серии пряников с контролем самого широкого имени, дуговые надписи на торт, бумажная лента Lambeth, пересчёт рецепта на партию форм и ссылка согласования для заказчицы. Всё считается на вашем компьютере.',
      'hero.b1': '0 установок', 'hero.b2': 'Печать 1:1 · A4 и Letter', 'hero.b3': 'Работает офлайн', 'hero.b4': 'Данные не уходят на сервер',
      'tab.cookies': 'Серия пряников', 'tab.cake': 'Торт, бенто и лента Lambeth', 'tab.batch': 'Калькулятор теста и крема', 'tab.print': 'Печать 1:1 и согласование',

      'c.title': 'Серия именных пряников и топперов', 'c.listLabel': 'Список гостей (до 60)',
      'c.listHint': 'Нумерация и маркеры убираются сами. «Имя | вторая строка» — две строки на пряник.',
      'c.listPh': '1. Анна\n2. Иван | Свидетель\n3) Мария\n• Александр',
      'c.demoWedding': 'Свадебный демо-список', 'c.demoKids': 'Детский демо-список', 'c.clear': 'Очистить',
      'c.pair': 'Парный режим: 2 имени на пряник', 'c.shape': 'Контур вырубки', 'c.size': 'Размер пряника',
      'c.margin': 'Отступ под кант айсинга', 'c.font': 'Шрифт', 'c.guides': 'Показывать безопасную зону текста',
      'c.uniform': 'Единый кегль на всю коробку', 'c.widest': 'Самое широкое имя', 'c.ok': 'Все имена читаемы (≥ {min} мм)',
      'c.low': 'Мельче {min} мм: {n} — нажмите, чтобы перейти', 'c.empty': 'Вставьте список гостей или загрузите демо.',
      'c.count': '{n} из 60', 'c.truncated': 'Ещё {n} строк не поместились: лимит 60 позиций.',
      'c.toPrint': 'На лист печати 1:1', 'c.toProof': 'Ссылка согласования', 'c.limitW': 'ширина', 'c.limitH': 'высота',
      'c.tipLow': 'Совет: сократите имя, уменьшите кант, увеличьте пряник или выберите узкий шрифт.',
      'shape.circle': 'Круг', 'shape.heart': 'Сердце', 'shape.hexagon': 'Шестиугольник', 'shape.plaque': 'Табличка', 'shape.oval': 'Овал', 'shape.cloud': 'Облако', 'shape.square': 'Квадрат', 'shape.rect': 'Прямоугольник',
      'c.sampleHint': 'Образец вырубки — введите список слева или выберите штамп',
      'k.shape': 'Форма торта или пирога',

      'k.title': 'Торт и бенто: вид сверху', 'k.diameter': 'Размер / диаметр', 'k.presets': 'Быстрый выбор',
      'k.bento': 'Бенто 10', 'k.center': 'Надпись в центре', 'k.centerPh': 'С днём\nрождения!', 'k.size': 'Кегль, мм',
      'k.offset': 'Сдвиг по вертикали, мм', 'k.top': 'Дуга сверху', 'k.bottom': 'Дуга снизу', 'k.radius': 'Радиус дуги, %',
      'k.spacing': 'Интервал букв, мм', 'k.rotation': 'Поворот, °', 'k.marks': 'Разметка и нарезка (торт · пирог · пицца)', 'k.slices': 'Порционные секторы',
      'k.none': 'нет', 'k.sliceRot': 'Поворот разметки, °', 'k.rings': 'Концентрические кольца', 'k.markers': 'Свечи и ягоды',
      'k.markerR': 'Радиус маркеров, %', 'k.image': 'Контур из картинки (офлайн)', 'k.imageHint': 'PNG, JPEG или SVG. Файл обрабатывается в браузере и не отправляется на сервер.',
      'k.upload': 'Загрузить логотип или рисунок', 'k.mode': 'Режим', 'k.modeEdges': 'Контур (Собель)', 'k.modeFill': 'Силуэт (порог)',
      'k.threshold': 'Порог яркости', 'k.scale': 'Размер рисунка, % диаметра', 'k.imgOffset': 'Сдвиг рисунка, мм', 'k.invert': 'Инверсия',
      'k.mirror': 'Зеркально (для печати на вафельной или шоколадной плёнке)', 'k.removeImg': 'Убрать рисунок',
      'k.sheets': 'Листов при печати на {paper}: {n}', 'k.oneSheet': 'Помещается на один лист',
      'l.title': 'Боковая бумажная лента-шаблон Lambeth', 'l.lead': 'Распечатайте ленту 1:1, оберните охлаждённый торт и наколите зубочисткой точки гирлянд — без поворотного угломера.',
      'l.d': 'Диаметр яруса D, см', 'l.sync': 'Как у торта сверху', 'l.h': 'Высота яруса H, см', 'l.waves': 'Число волн', 'l.drop': 'Провисание гирлянды, мм',
      'l.top': 'Отступ точек крепления от верха, мм', 'l.layers': 'Второй ряд гирлянд', 'l.pricks': 'Точек прокола на волну', 'l.glue': 'Клапан для склейки, мм',
      'l.length': 'Длина ленты π·D', 'l.swag': 'Ширина волны', 'l.pieces': 'Полос на {paper}', 'l.tooDeep': 'Гирлянда не помещается по высоте: уменьшите провисание или отступ.',

      'b.title': 'Партийный пересчёт форм', 'b.mode': 'Базис расчёта', 'b.modeVol': 'По объёму теста или мусса', 'b.modeSurf': 'По площади покрытия кремом или ганашем',
      'b.units': 'Единицы', 'b.source': 'Исходная форма (из рецепта)', 'b.targets': 'Целевая партия: 1–6 форм или ярусов', 'b.shape': 'Форма',
      'b.round': 'Круг', 'b.square': 'Квадрат', 'b.rect': 'Прямоугольник', 'b.a': 'Ø / сторона', 'b.b': 'Ширина', 'b.h': 'Высота H', 'b.n': 'Кол-во',
      'b.add': 'Добавить форму', 'b.demo': 'Демо: 2 яруса 24 + 16 см и 4 бенто по 10 см', 'b.k': 'Коэффициент партии',
      'b.recipe': 'Рецепт', 'b.preset': 'Пресет', 'b.egg': 'Вес 1 яйца, г', 'b.ing': 'Ингредиент', 'b.amount': 'Кол-во', 'b.unit': 'Ед.',
      'b.addIng': 'Добавить ингредиент', 'b.scaled': 'Пересчитанный рецепт', 'b.perPan': 'Сколько грамм отвесить в каждую форму партии',
      'b.each': 'в 1 форму', 'b.rowTotal': 'на строку', 'b.total': 'Итого масса', 'b.share': 'Доля', 'b.remove': 'Удалить',
      'b.eggsWhole': '{n} шт. + {g} г', 'b.unitG': 'г', 'b.unitOz': 'oz', 'b.unitEgg': 'яйца',
      'b.metricVol': 'объём', 'b.metricSurf': 'площадь покрытия', 'b.maxRows': 'Максимум 6 форм в партии.',
      'preset.sponge': 'Бисквит', 'preset.creamcheese': 'Крем-чиз на покрытие', 'preset.ganache': 'Ганаш', 'preset.ginger': 'Пряничное тесто', 'preset.custom': 'Свой рецепт',

      'p.title': 'Печатные листы 1:1 (A4 / US Letter)', 'p.paper': 'Формат бумаги', 'p.include': 'Что напечатать',
      'p.calib': 'Лист 1: контрольный квадрат 100 × 100 мм и сводка', 'p.cookies': 'Трафареты пряников 1:1', 'p.cake': 'Торт сверху (с разбивкой на листы)',
      'p.lambeth': 'Полосы боковой ленты Lambeth', 'p.mini': 'Уменьшенный лист согласования (все пряники на 1 странице)',
      'p.mirror': 'Зеркальная печать (сахарная и вафельная бумага)', 'p.numbering': 'Номера позиций', 'p.order': 'Название заказа', 'p.orderPh': 'Свадьба Анны и Ивана, 14.02',
      'p.customer': 'Заказчица', 'p.customerPh': 'Имя заказчицы', 'p.print': 'Печать / Сохранить PDF', 'p.pdfDirect': 'Скачать векторный PDF 1:1 (.pdf)', 'p.preview': 'Предпросмотр листов', 'p.sheets': 'Листов: {n}',
      'p.svg': 'SVG', 'p.printHint': 'В диалоге печати выберите масштаб 100% («Фактический размер») и отключите «Подогнать по размеру». Для PDF выберите «Сохранить как PDF».',
      'p.nothing': 'Отметьте хотя бы один тип листов.',
      'q.title': 'Ссылка согласования для заказчицы (#proof)', 'q.lead': 'Заказчица откроет ссылку в WhatsApp или Telegram, отметит каждую позицию и пришлёт отчёт с кодом ревизии. Сервер не нужен: всё упаковано в саму ссылку.',
      'q.kind': 'Что согласуем', 'q.kCookies': 'Пряники', 'q.kCake': 'Надписи на торте', 'q.kBoth': 'Пряники и торт', 'q.maker': 'Кондитер (подпись)', 'q.makerPh': 'Например, «Пряничная мастерская Ольги»',
      'q.copy': 'Скопировать ссылку согласования для заказчицы', 'q.open': 'Открыть как заказчица', 'q.check': 'Проверить ссылку',
      'q.len': 'Длина ссылки: {n} символов', 'q.lenOk': 'подходит для мессенджеров', 'q.lenWarn': 'длинная: лучше отправить в Telegram', 'q.lenBad': 'слишком длинная: сократите список',
      'q.rev': 'Код ревизии', 'q.copied': 'Ссылка скопирована. Вставьте её в чат с заказчицей.', 'q.checkOk': 'Ссылка открывается, код ревизии совпал: {rev}',
      'q.checkFail': 'Ссылка не прошла проверку', 'q.none': 'Нет данных для согласования: добавьте имена или надпись на торт.',
      'q.offline': 'Код ревизии считается локально (SHA-256) и на https://, и при открытии файла с рабочего стола.',

      'app.kicker': 'Мобильное приложение', 'app.title': 'Cake & Cookie Stencil Pro — AR-проектор над тортом',
      'app.lead': 'Ноутбук неудобно вешать над поворотным столиком. В приложении телефон проецирует трафарет поверх камеры: обводите кремом без бумаги, а планшет превращается в световой стол для перевода рисунка.',
      'app.f1': 'AR-обводка кремом через камеру', 'app.f2': 'Режим светового стола на планшете', 'app.f3': 'Те же шрифты и контуры, что в веб-студии',
      'app.play': 'Google Play', 'app.ios': 'App Store', 'app.iosSoon': 'App Store — ссылка появится после публикации', 'app.privacy': 'Политика конфиденциальности приложения',

      'f.tagline': 'Веб-студия трафаретов для домашних кондитеров. Без регистрации, без серверов, без рекламы.',
      'f.tools': 'Инструменты', 'f.guide': 'Таблицы пересчёта форм', 'f.pansize': 'Калькулятор размера форм', 'f.portal': 'Портал Colibri Labs',
      'f.legal': 'Конфиденциальность и условия', 'f.support': 'Поддержка', 'f.reset': 'Сбросить проект', 'f.export': 'Экспорт проекта (.json)', 'f.import': 'Импорт проекта',
      'f.stage': 'Stage 1: все функции бесплатны, оплата не требуется.',

      'm.resetTitle': 'Сбросить проект?', 'm.resetText': 'Списки, надписи, рецепт и настройки печати вернутся к начальным. Это действие нельзя отменить.',
      'm.cancel': 'Отмена', 'm.confirm': 'Сбросить', 'm.ok': 'Понятно',
      't.saved': 'Проект сохранён в этом браузере', 't.reset': 'Проект сброшен', 't.imgFail': 'Не удалось прочитать картинку. Попробуйте PNG или JPEG.',
      't.imported': 'Проект загружен', 't.importFail': 'Файл проекта не распознан', 't.copyFail': 'Не удалось скопировать автоматически: выделите текст и скопируйте вручную.',
      't.fontsLoading': 'Загружаются шрифты…', 't.noStorage': 'Браузер запретил сохранение: проект будет жить до закрытия вкладки.',

      'sheet.title': 'Лист печати 1:1', 'sheet.calib': 'Контрольный квадрат и сводка', 'sheet.calibHint': 'Проверьте масштаб линейкой до печати трафаретов на сахарной или вафельной бумаге.',
      'sheet.calibCheck': 'Сторона квадрата должна быть ровно 100 мм', 'sheet.page': 'стр.', 'sheet.cookies': 'Пряники 1:1', 'sheet.cake': 'Торт 1:1',
      'sheet.tile': 'лист', 'sheet.overlap': 'нахлёст', 'sheet.lambeth': 'Лента Lambeth', 'sheet.waves': 'волн', 'sheet.glue': 'клей',
      'sheet.joinPrev': 'совместить с полосой', 'sheet.mini': 'Лист согласования', 'sheet.items': 'позиций', 'sheet.scale': 'масштаб',
      'sum.order': 'Заказ', 'sum.customer': 'Заказчица', 'sum.date': 'Дата', 'sum.rev': 'Код ревизии', 'sum.paper': 'Бумага', 'sum.mirror': 'зеркально',
      'sum.cookies': 'Пряники', 'sum.font': 'Шрифт', 'sum.cake': 'Торт', 'sum.sheets': 'листа', 'sum.lambeth': 'Лента Lambeth',

      'pr.title': 'Согласование надписей', 'pr.lead': 'Проверьте каждую надпись: имена, даты и знаки. Отметьте «Проверено» или напишите правку к номеру.',
      'pr.from': 'От кондитера', 'pr.order': 'Заказ', 'pr.rev': 'Код ревизии', 'pr.checked': 'Проверено без опечаток ✓', 'pr.fix': 'Правка к №{n}', 'pr.fixPh': 'Как должно быть написано?',
      'pr.progress': 'Проверено {a} из {b}', 'pr.allOk': 'Отметить все как проверенные', 'pr.copy': 'Скопировать отчёт для кондитера', 'pr.copied': 'Отчёт скопирован — отправьте его кондитеру в мессенджер.',
      'pr.cake': 'Надписи на торте', 'pr.center': 'В центре', 'pr.top': 'Дуга сверху', 'pr.bottom': 'Дуга снизу', 'pr.cookies': 'Именные пряники',
      'pr.error': 'Ссылка повреждена или неполная', 'pr.errorHint': 'Попросите кондитера прислать ссылку ещё раз целиком: мессенджер мог обрезать её конец.',
      'pr.empty': 'Это страница согласования. Откройте её по ссылке от кондитера.', 'pr.toStudio': 'Открыть веб-студию CakeStencil',
      'pr.reportHead': 'CakeStencil · Согласование надписей', 'pr.reportTotal': 'Всего позиций: {n} · Подтверждено: {a} · Правки: {b}',
      'pr.reportOk': 'Все надписи проверены, опечаток нет.', 'pr.unchecked': 'не проверено', 'pr.note': 'Код ревизии подтверждает, что вы проверили именно эту версию макета.'
    },
    en: {
      'k.topPh': 'Olivia', 'k.botPh': '02 · 14 · 2027',
      'k.demo': 'Load demo text', 'k.clearText': 'Clear text',
      'c.stampTitle': 'Cookie picture / stamp', 'c.stampScale': 'Picture size, %', 'c.qtyNoText': 'Cookie count (picture only)',
      'c.uploadImg': 'Upload custom logo / drawing', 'c.removeImg': 'Remove custom picture',
      'k.stampTitle': 'Built-in cake picture (1:1)', 'k.stampSize': 'Picture size, mm', 'k.stampOff': 'Picture vertical offset, mm',
      'stamp.none': 'None', 'stamp.heart': 'Heart', 'stamp.crown': 'Crown', 'stamp.rings': 'Rings',
      'stamp.bow': 'Bow', 'stamp.bear': 'Teddy', 'stamp.star': 'Star', 'stamp.flower': 'Flower',
      'stamp.butterfly': 'Butterfly', 'stamp.candle': 'Candle', 'stamp.cupcake': 'Cupcake', 'stamp.snowflake': 'Snowflake',
      'page.title.studio': 'CakeStencil Web Studio — 1:1 Cookie & Cake Stencils Online',
      'page.title.guide': 'Cake Pan Conversion Tables (16–26 cm, Square & Bento) · CakeStencil',
      'page.title.legal': 'Privacy Policy & Terms · CakeStencil & Cake & Cookie Stencil Pro',
      'page.title.proof': 'Lettering Approval · CakeStencil',
      'u.mm': 'mm', 'u.cm': 'cm',
      'nav.studio': 'Studio', 'nav.guide': 'Pan guide', 'nav.app': 'Mobile app', 'nav.legal': 'Privacy',
      'ui.theme': 'Theme', 'ui.themeDark': 'Dark theme', 'ui.themeLight': 'Light theme', 'ui.lang': 'Language',
      'hero.kicker': 'CakeStencil Web Studio · free · no sign-up',
      'hero.title': 'True 1:1 cookie and cake stencils, right in your browser',
      'hero.lead': 'Named cookie batches with a widest-name check, curved cake lettering, a paper Lambeth side wrap, recipe scaling for a whole batch of pans and a no-server approval link for your client. Everything runs on your computer.',
      'hero.b1': 'Nothing to install', 'hero.b2': '1:1 print · A4 & Letter', 'hero.b3': 'Works offline', 'hero.b4': 'No data sent to a server',
      'tab.cookies': 'Cookie batch', 'tab.cake': 'Cake, bento & Lambeth wrap', 'tab.batch': 'Batter & frosting calculator', 'tab.print': '1:1 print & approval',

      'c.title': 'Named cookie & topper batch', 'c.listLabel': 'Guest list (up to 60)',
      'c.listHint': 'Numbers and bullets are removed automatically. “Name | second line” gives a two-line cookie.',
      'c.listPh': '1. Olivia\n2. Liam | Best man\n3) Emma\n• Alexander',
      'c.demoWedding': 'Wedding demo list', 'c.demoKids': 'Kids party demo', 'c.clear': 'Clear',
      'c.pair': 'Pair mode: 2 names per cookie', 'c.shape': 'Cutter shape', 'c.size': 'Cookie size',
      'c.margin': 'Safe piping margin', 'c.font': 'Font', 'c.guides': 'Show text safe area',
      'c.uniform': 'One font size for the whole box', 'c.widest': 'Widest name', 'c.ok': 'All names readable (≥ {min} mm)',
      'c.low': 'Smaller than {min} mm: {n} — click to jump', 'c.empty': 'Paste a guest list or load a demo.',
      'c.count': '{n} of 60', 'c.truncated': '{n} more lines did not fit: the limit is 60 items.',
      'c.toPrint': 'To the 1:1 print sheet', 'c.toProof': 'Approval link', 'c.limitW': 'width', 'c.limitH': 'height',
      'c.tipLow': 'Tip: shorten the name, reduce the margin, use a bigger cookie or a narrower font.',
      'shape.circle': 'Circle', 'shape.heart': 'Heart', 'shape.hexagon': 'Hexagon', 'shape.plaque': 'Plaque', 'shape.oval': 'Oval', 'shape.cloud': 'Cloud', 'shape.square': 'Square', 'shape.rect': 'Rectangle',
      'c.sampleHint': 'Sample cutter preview — enter names on the left or pick a stamp',
      'k.shape': 'Cake or pie shape',

      'k.title': 'Cake & bento: top view', 'k.diameter': 'Size / diameter', 'k.presets': 'Quick pick',
      'k.bento': 'Bento 10', 'k.center': 'Centre lettering', 'k.centerPh': 'Happy\nBirthday!', 'k.size': 'Size, mm',
      'k.offset': 'Vertical offset, mm', 'k.top': 'Top arc', 'k.bottom': 'Bottom arc', 'k.radius': 'Arc radius, %',
      'k.spacing': 'Letter spacing, mm', 'k.rotation': 'Rotation, °', 'k.marks': 'Cake, pie & pizza slice markings', 'k.slices': 'Portion slices',
      'k.none': 'none', 'k.sliceRot': 'Markings rotation, °', 'k.rings': 'Concentric rings', 'k.markers': 'Candles & berries',
      'k.markerR': 'Marker radius, %', 'k.image': 'Outline from an image (offline)', 'k.imageHint': 'PNG, JPEG or SVG. Processed in your browser, never uploaded.',
      'k.upload': 'Upload a logo or drawing', 'k.mode': 'Mode', 'k.modeEdges': 'Outline (Sobel)', 'k.modeFill': 'Silhouette (threshold)',
      'k.threshold': 'Brightness threshold', 'k.scale': 'Image size, % of diameter', 'k.imgOffset': 'Image offset, mm', 'k.invert': 'Invert',
      'k.mirror': 'Mirror (for edible wafer or chocolate transfer sheets)', 'k.removeImg': 'Remove image',
      'k.sheets': 'Sheets on {paper}: {n}', 'k.oneSheet': 'Fits on one sheet',
      'l.title': 'Lambeth side-tier paper wrap strip', 'l.lead': 'Print the strip 1:1, wrap the chilled cake and prick the garland points with a toothpick — no turntable protractor needed.',
      'l.d': 'Tier diameter D, cm', 'l.sync': 'Same as the cake top', 'l.h': 'Tier height H, cm', 'l.waves': 'Number of swags', 'l.drop': 'Garland drop, mm',
      'l.top': 'Attachment points from the top, mm', 'l.layers': 'Second garland row', 'l.pricks': 'Prick points per swag', 'l.glue': 'Glue tab, mm',
      'l.length': 'Strip length π·D', 'l.swag': 'Swag width', 'l.pieces': 'Strips on {paper}', 'l.tooDeep': 'The garland does not fit the height: reduce the drop or offset.',

      'b.title': 'Batch pan scaling', 'b.mode': 'Scaling basis', 'b.modeVol': 'By batter or mousse volume', 'b.modeSurf': 'By buttercream or ganache coating area',
      'b.units': 'Units', 'b.source': 'Source pan (from the recipe)', 'b.targets': 'Target batch: 1–6 pans or tiers', 'b.shape': 'Shape',
      'b.round': 'Round', 'b.square': 'Square', 'b.rect': 'Rectangle', 'b.a': 'Ø / side', 'b.b': 'Width', 'b.h': 'Height H', 'b.n': 'Qty',
      'b.add': 'Add a pan', 'b.demo': 'Demo: 2 tiers 24 + 16 cm and 4 bento 10 cm', 'b.k': 'Batch factor',
      'b.recipe': 'Recipe', 'b.preset': 'Preset', 'b.egg': 'Weight of 1 egg, g', 'b.ing': 'Ingredient', 'b.amount': 'Amount', 'b.unit': 'Unit',
      'b.addIng': 'Add an ingredient', 'b.scaled': 'Scaled recipe', 'b.perPan': 'How many grams go into each pan of the batch',
      'b.each': 'per pan', 'b.rowTotal': 'per row', 'b.total': 'Total weight', 'b.share': 'Share', 'b.remove': 'Remove',
      'b.eggsWhole': '{n} pcs + {g} g', 'b.unitG': 'g', 'b.unitOz': 'oz', 'b.unitEgg': 'eggs',
      'b.metricVol': 'volume', 'b.metricSurf': 'coating area', 'b.maxRows': 'Up to 6 pans per batch.',
      'preset.sponge': 'Sponge cake', 'preset.creamcheese': 'Cream cheese frosting', 'preset.ganache': 'Ganache', 'preset.ginger': 'Gingerbread dough', 'preset.custom': 'Custom recipe',

      'p.title': '1:1 print sheets (A4 / US Letter)', 'p.paper': 'Paper size', 'p.include': 'What to print',
      'p.calib': 'Sheet 1: 100 × 100 mm test square and summary', 'p.cookies': '1:1 cookie stencils', 'p.cake': 'Cake top (tiled across sheets)',
      'p.lambeth': 'Lambeth side wrap strips', 'p.mini': 'Reduced approval sheet (all cookies on 1 page)',
      'p.mirror': 'Mirror print (sugar & wafer paper)', 'p.numbering': 'Item numbers', 'p.order': 'Order name', 'p.orderPh': 'Anna & Ivan wedding, Feb 14',
      'p.customer': 'Client', 'p.customerPh': 'Client name', 'p.print': 'Print / Save as PDF', 'p.pdfDirect': 'Download 1:1 Vector PDF (.pdf)', 'p.preview': 'Sheet preview', 'p.sheets': 'Sheets: {n}',
      'p.svg': 'SVG', 'p.printHint': 'In the print dialog choose 100% / “Actual size” and turn off “Fit to page”. For a PDF choose “Save as PDF”.',
      'p.nothing': 'Tick at least one sheet type.',
      'q.title': 'Approval link for your client (#proof)', 'q.lead': 'Your client opens the link in WhatsApp or Telegram, ticks every item and sends back a report with a revision code. No server needed: everything lives inside the link.',
      'q.kind': 'What to approve', 'q.kCookies': 'Cookies', 'q.kCake': 'Cake lettering', 'q.kBoth': 'Cookies & cake', 'q.maker': 'Baker (signature)', 'q.makerPh': 'e.g. “Olga’s Gingerbread Studio”',
      'q.copy': 'Copy the approval link for your client', 'q.open': 'Open as the client', 'q.check': 'Test the link',
      'q.len': 'Link length: {n} characters', 'q.lenOk': 'fine for messengers', 'q.lenWarn': 'long: Telegram is safer', 'q.lenBad': 'too long: shorten the list',
      'q.rev': 'Revision code', 'q.copied': 'Link copied. Paste it into the chat with your client.', 'q.checkOk': 'The link opens and the revision code matches: {rev}',
      'q.checkFail': 'The link failed the check', 'q.none': 'Nothing to approve: add names or cake lettering.',
      'q.offline': 'The revision code is computed locally (SHA-256), both on https:// and when the file is opened from your desktop.',

      'app.kicker': 'Mobile app', 'app.title': 'Cake & Cookie Stencil Pro — an AR projector above your cake',
      'app.lead': 'A laptop is awkward to hang over a turntable. In the app your phone projects the stencil over the camera view so you can pipe without paper, and a tablet becomes a light table for tracing.',
      'app.f1': 'AR piping guide through the camera', 'app.f2': 'Light-table mode on a tablet', 'app.f3': 'Same fonts and outlines as the web studio',
      'app.play': 'Google Play', 'app.ios': 'App Store', 'app.iosSoon': 'App Store — link coming after release', 'app.privacy': 'App privacy policy',

      'f.tagline': 'A stencil web studio for home bakers. No sign-up, no servers, no ads.',
      'f.tools': 'Tools', 'f.guide': 'Pan conversion tables', 'f.pansize': 'Pan size calculator', 'f.portal': 'Colibri Labs portal',
      'f.legal': 'Privacy & terms', 'f.support': 'Support', 'f.reset': 'Reset project', 'f.export': 'Export project (.json)', 'f.import': 'Import project',
      'f.stage': 'Stage 1: every feature is free, no payment required.',

      'm.resetTitle': 'Reset the project?', 'm.resetText': 'Lists, lettering, recipe and print settings return to defaults. This cannot be undone.',
      'm.cancel': 'Cancel', 'm.confirm': 'Reset', 'm.ok': 'Got it',
      't.saved': 'Project saved in this browser', 't.reset': 'Project reset', 't.imgFail': 'Could not read the image. Try PNG or JPEG.',
      't.imported': 'Project loaded', 't.importFail': 'Project file not recognised', 't.copyFail': 'Automatic copy failed: select the text and copy it manually.',
      't.fontsLoading': 'Loading fonts…', 't.noStorage': 'The browser blocked storage: the project lives until the tab is closed.',

      'sheet.title': '1:1 print sheet', 'sheet.calib': 'Test square & summary', 'sheet.calibHint': 'Check the scale with a ruler before printing on sugar or wafer paper.',
      'sheet.calibCheck': 'Each side of the square must measure exactly 100 mm', 'sheet.page': 'p.', 'sheet.cookies': 'Cookies 1:1', 'sheet.cake': 'Cake 1:1',
      'sheet.tile': 'sheet', 'sheet.overlap': 'overlap', 'sheet.lambeth': 'Lambeth strip', 'sheet.waves': 'swags', 'sheet.glue': 'glue',
      'sheet.joinPrev': 'align with strip', 'sheet.mini': 'Approval sheet', 'sheet.items': 'items', 'sheet.scale': 'scale',
      'sum.order': 'Order', 'sum.customer': 'Client', 'sum.date': 'Date', 'sum.rev': 'Revision code', 'sum.paper': 'Paper', 'sum.mirror': 'mirrored',
      'sum.cookies': 'Cookies', 'sum.font': 'Font', 'sum.cake': 'Cake', 'sum.sheets': 'sheets', 'sum.lambeth': 'Lambeth strip',

      'pr.title': 'Lettering approval', 'pr.lead': 'Check every piece of lettering: names, dates and punctuation. Tick “Checked” or write a correction for that number.',
      'pr.from': 'From your baker', 'pr.order': 'Order', 'pr.rev': 'Revision code', 'pr.checked': 'Checked, no typos ✓', 'pr.fix': 'Correction for #{n}', 'pr.fixPh': 'How should it be spelled?',
      'pr.progress': '{a} of {b} checked', 'pr.allOk': 'Mark all as checked', 'pr.copy': 'Copy the report for your baker', 'pr.copied': 'Report copied — send it to your baker in the messenger.',
      'pr.cake': 'Cake lettering', 'pr.center': 'Centre', 'pr.top': 'Top arc', 'pr.bottom': 'Bottom arc', 'pr.cookies': 'Named cookies',
      'pr.error': 'The link is damaged or incomplete', 'pr.errorHint': 'Ask your baker to send the full link again: the messenger may have cut off its end.',
      'pr.empty': 'This is the approval page. Open it from the link your baker sent you.', 'pr.toStudio': 'Open CakeStencil web studio',
      'pr.reportHead': 'CakeStencil · Lettering approval', 'pr.reportTotal': 'Items: {n} · Approved: {a} · Corrections: {b}',
      'pr.reportOk': 'All lettering checked, no typos.', 'pr.unchecked': 'not checked', 'pr.note': 'The revision code proves you checked exactly this version of the layout.'
    }
  };

  var lang = 'en';
  var STORE_KEY = 'cakestencil.lang';

  function store(k, v) {
    try { if (v === undefined) return window.localStorage.getItem(k); window.localStorage.setItem(k, v); } catch (e) { return null; }
    return null;
  }

  function detect() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'ru' || q === 'en') return q;
    } catch (e) { /* old engines */ }
    var saved = store(STORE_KEY);
    if (saved === 'ru' || saved === 'en') return saved;
    var nav = (typeof navigator !== 'undefined' && (navigator.languages && navigator.languages[0] || navigator.language)) || 'en';
    return /^(ru|uk|be|kk)/i.test(nav) ? 'ru' : 'en';
  }

  function t(key, vars) {
    var s = (D[lang] && D[lang][key]) || D.en[key] || D.ru[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  function apply(rootEl) {
    var r = rootEl || document;
    document.documentElement.lang = lang;
    var tk = document.documentElement.getAttribute('data-title-key');
    if (tk) document.title = t(tk);
    r.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    r.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    r.querySelectorAll('[data-lang-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-btn') === lang)); });
  }

  function set(l, persist) {
    lang = l === 'en' ? 'en' : 'ru';
    if (persist !== false) store(STORE_KEY, lang);
    if (typeof document !== 'undefined') apply();
    return lang;
  }

  return { D: D, t: t, set: set, get: function () { return lang; }, detect: detect, apply: apply };
});
