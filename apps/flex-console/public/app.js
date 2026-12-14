Warning: truncated output (original token count: 98954)
Total output lines: 2552

/* MARINA SMART FLEX · role-bound read-only client. No browser access tokens. */
'use strict';
const translations = {
 ru:{partner:'Мои предложения',financeCenter:'Финансовый центр',frozen:'Заморожено',commercial:'КОММЕРЧЕСКАЯ ПЛАТФОРМА',warning:'Нет реальных платежей и выплат. Доступ к гостиничной PMS не изменяется.',lang:'Язык',login:'Войти',logout:'Выйти',welcome:'Центр управления',overview:'Обзор',hotels:'Гостиницы',catalog:'Каталог функций',obligations:'Начисления партнёрам',subscription:'Моя подписка',earnings:'Мои начисления',notConfigured:'Отдельная QA-среда ещё не подключена',configHelp:'Для настоящих данных нужен отдельный FLEX API и платформенный OIDC/MFA. Пока здесь не показываются вымышленные финансы.',loginPrompt:'Для просмотра данных войдите через защищённый платформенный доступ.',hotelList:'Реестр гостиниц',search:'Поиск по названию',hotel:'Гостиница',status:'Статус',currency:'Валюта',actions:'Действия',open:'Открыть',noHotels:'Гостиницы ещё не зарегистрированы.',back:'Все гостиницы',invoices:'Счета',invoice:'Номер счёта',total:'Сумма',due:'Срок',noInvoices:'Счетов нет',noSubscription:'Активная подписка отсутствует.',planStatus:'Подписка',enforcement:'Режим контроля',periodStart:'Начало периода',periodEnd:'Конец периода',grace:'Льготный период',features:'Опубликованные функции',sku:'Код SKU',price:'Цена в месяц',noCatalog:'Опубликованных функций пока нет',accessDenied:'Нет доступа к этим данным',error:'Не удалось получить данные',retry:'Повторить',agent:'Агент продаж',investor:'Инвестор',net:'Начислено с учётом возвратов',gross:'Начислено',refunds:'Сторнировано',paid:'Фактически выплачено',events:'Операций',notImplemented:'Подтверждённые выплаты пока не подключены.',periodDay:'День',periodWeek:'Неделя',periodMonth:'Месяц',role:'Роль',billingHold:'Роль BILLING: управление платежами отключено до отдельного решения.',readOnly:'Только чтение',noData:'Данных за период нет',activeHotels:'Гостиниц в реестре',activeSku:'Опубликованных функций',groups:'Категория',sum:'Начисления',helpQa:'Все значения поступают исключительно из FLEX QA API, не из PMS и не из макетов.',ownerHotels:'Ваши отели',selected:'Карточка гостиницы',openBack:'Вернуться',noSelected:'Нет закреплённых гостиниц',go:'Перейти',period:'Период',expires:'Истекает',count:'Количество',noPartners:'Начислений нет',emptyTitle:'Данных нет',addHotel:'Добавить гостиницу',createHotel:'Создать тестовую гостиницу',registerHotel:'Зарегистрировать в QA',name:'Название гостиницы',cancel:'Отмена',refresh:'Обновить',export:'Экспорт CSV',onlyQa:'Регистрация создаёт только PENDING-запись в отдельном FLEX QA. Она не активирует подписку и не изменяет PMS.',notEnabled:'Создание гостиницы станет доступно после подключения изолированного FLEX QA и MFA.',created:'Гостиница зарегистрирована в QA',saving:'Сохранение...',allStatuses:'Все статусы',registered:'Регистрация',qaScope:'Только синтетические тестовые данные. Не используйте реальные имена, договоры и платежи.',linkHotel:'Связать с MARINA SMART',linkTitle:'Подтверждение связи гостиницы',linkHelp:'Подключение требует доверенной подписи MARINA SMART. Заявка сама не подключает и не активирует гостиницу.',linkDisabled:'Доверенное подключение доступно только в изолированной FLEX QA после настройки подписывающего сервера.',deployment:'ID проверенного развёртывания',property:'ID гостиницы в MARINA SMART',createChallenge:'Запросить проверку связи',challenge:'Подписываемое сообщение',expiresAt:'Действительно до',signature:'Подпись доверенного сервера (Base64)',confirmLink:'Подтвердить подпись',linked:'Связь криптографически подтверждена. Состояние подписки и права доступа не изменены.',challengeResult:'Запрос на подпись создан. Передайте сообщение доверенному серверу MARINA SMART.',linkError:'Проверка связи отклонена',badSignature:'Нужна подпись от доверенного сервера, нельзя вводить произвольную строку.',hotelError:'Регистрация отклонена сервером',searchHelp:'Фильтр по названию и статусу',adminCatalog:'Управление каталогом',createSku:'Добавить функцию (план)',newPrice:'Новая версия цены',priceHistory:'История цен',skuTitle:'Название функции',capability:'Серверная возможность',startPrice:'Дата начала действия цены',savePlanned:'Создать PLANNED SKU',savePrice:'Сохранить будущую цену',skuVersion:'Версия',sourceStatus:'Каталог',configure:'Черновик подписки',configurationDraft:'Новый черновик подписки',draftList:'История черновиков',draftTitle:'Название пакета',selectFunctions:'Функции для предложения',saveDraft:'Сохранить черновик',draftOnly:'Это коммерческий черновик без оплаты, активации подписки и изменения доступа. Не создаёт договор или счёт.',notPublished:'Созданная функция имеет статус PLANNED; нельзя считать её доступной гостиницам до отдельной публикации.',priceChanged:'Новая версия цены записана; прежняя история сохранена.',draftCreated:'Черновик сохранён. Доступ не изменён.',noDrafts:'Черновиков пока нет',noSelectable:'Сначала необходимо наличие утверждённых доступных SKU с ценами на дату начала.',draftSettings:'Параметры подписки',yearPrice:'Цена в KGS за месяц',operationBlocked:'Администрирование каталога доступно только в отдельной FLEX QA после настройки MFA.',adminError:'Сервер отклонил операцию',openHistory:'История',monthlyEstimate:'Предварительная стоимость за месяц',draftDatesError:'Проверьте даты черновика: начало не раньше вчерашнего дня и не дальше года; окончание не раньше начала и не более чем через 366 дней.',hotelTabOverview:'Обзор',hotelTabFinance:'Финансы',hotelTabUsage:'Использование',hotelTabRelations:'Агенты и партнёры',hotelTabHistory:'История',hotelTabPending:'Источник данных ещё не подключён к FLEX QA. Здесь нет вымышленных показателей.',draftEstimate:'Предварительная сумма за месяц (KGS)',draftEstimateDisclaimer:'Предварительная сумма по доступным ценам на дату начала. Не счёт, не договор и не подтверждённая выручка.',draftPriceUnavailable:'Для выбранной даты нет подтверждённой цены. Измените дату или состав модулей.',draftSelectModules:'Выберите дополнительные модули.',packageType:'Тип тарифного предложения',packageCustom:'Индивидуальный',sharedTemplate:'Общий шаблон модулей',manualSelection:'Выбрать модули вручную',publishTemplate:'Сохранить состав как общий шаблон',templateSaved:'Шаблон сохранён',packageNote:'BASE, BUSINESS и PREMIUM — названия предложений. Состав, цены и подключение модулей не назначаются автоматически.',packageLabel:'Название предложения',packageTitleRequired:'Укажите название предложения.',packageDiscount:'Скидка (%)',packageTrial:'Пробный период (дней)',packageCustomPrice:'Индивидуальная цена за месяц (сом)',packageSave:'Сохранить версию тарифа',packageSaved:'Версия тарифного предложения сохранена. Подписка не активирована.',packageHistory:'История версий тарифов',packagePriceOverride:'Индивидуальная цена допустима только в CUSTOM без процентной скидки.',onlyFuture:'Стоимость вступит в силу только с указанной будущей даты.'},
 kg:{partner:'Менин сунуштарым',financeCenter:'Каржы борбору',frozen:'Токтотулган',commercial:'КОММЕРЦИЯЛЫК ПЛАТФОРМА',warning:'Чыныгы төлөмдөр жана которуулар жок. Мейманкананын PMS тутуму өзгөрбөйт.',lang:'Тил',login:'Кирүү',logout:'Чыгуу',welcome:'Башкаруу борбору',overview:'Жалпы көрүнүш',hotels:'Мейманканалар',catalog:'Функциялар каталогу',obligations:'Өнөктөштөрдүн эсептөөлөрү',subscription:'Менин жазылуум',earnings:'Менин эсептөөлөрүм',notConfigured:'Өзүнчө QA чөйрөсү туташа элек',configHelp:'Чыныгы маалымат үчүн FLEX API жана OIDC/MFA керек. Бул жерде ойдон чыгарылган каржы маалыматтары жок.',loginPrompt:'Маалымат көрүү үчүн коопсуз каттоо аркылуу кириңиз.',hotelList:'Мейманканалар тизмеси',search:'Аты боюнча издөө',hotel:'Мейманкана',status:'Абалы',currency:'Валюта',actions:'Аракеттер',open:'Ачуу',noHotels:'Азырынча мейманканалар жок.',back:'Бардык мейманканалар',invoices:'Эсеп-фактуралар',invoice:'Эсеп номери',total:'Сумма',due:'Мөөнөт',noInvoices:'Эсептер жок',noSubscription:'Активдүү жазылуу жок.',planStatus:'Жазылуу',enforcement:'Көзөмөл режими',periodStart:'Мөөнөттүн башы',periodEnd:'Мөөнөттүн аягы',grace:'Жеңилдетилген мөөнөт',features:'Жарыяланган функциялар',sku:'SKU коду',price:'Айлык баа',noCatalog:'Азырынча функциялар жок',accessDenied:'Уруксат жок',error:'Маалымат алынбады',retry:'Кайра аракеттенүү',agent:'Сатуу агенти',investor:'Инвестор',net:'Кайтарууларды эске алган эсептөө',gross:'Эсептелди',refunds:'Жокко чыгарылды',paid:'Иш жүзүндө төлөндү',events:'Операциялар',notImplemented:'Ырасталган төлөмдөр туташа элек.',periodDay:'Күн',periodWeek:'Жума',periodMonth:'Ай',role:'Роль',billingHold:'BILLING ролу: төлөмдөрдү башкаруу өзүнчө чечимге чейин өчүрүлгөн.',readOnly:'Окуу гана',noData:'Бул мезгилге маалымат жок',activeHotels:'Мейманканалар',activeSku:'Жарыяланган функциялар',groups:'Топ',sum:'Эсептөөлөр',helpQa:'Баардык маалымат FLEX QA API аркылуу алынат.',ownerHotels:'Сиздин мейманканалар',selected:'Мейманкана картасы',openBack:'Артка',noSelected:'Бекитилген мейманкана жок',go:'Өтүү',period:'Мезгил',expires:'Бүтөт',count:'Саны',noPartners:'Эсептөөлөр жок',emptyTitle:'Маалымат жок',addHotel:'Мейманкана кошуу',createHotel:'QA мейманканасын түзүү',registerHotel:'QA каттоо',name:'Мейманкананын аталышы',cancel:'Жокко чыгаруу',refresh:'Жаңыртуу',export:'CSV чыгаруу',onlyQa:'QA ичинде PENDING гана түзүлөт. Жазылууга жана PMSке таасир этпейт.',notEnabled:'Жаңы мейманкана үчүн өзүнчө QA жана MFA керек.',created:'QA мейманкана катталды',saving:'Сакталууда...',allStatuses:'Бардык абалдар',registered:'Каттоо',qaScope:'Синтетикалык тесттик гана маалымат. Чыныгы келишимдерди колдонбоңуз.',linkHotel:'MARINA SMART менен туташтыруу',linkTitle:'Мейманкананы байланыштыруу',linkHelp:'MARINA SMART кол тамгасы керек. Суроо автоматтык кошпойт.',linkDisabled:'QA жана ишенимдүү кол тамга сервери керек.',deployment:'Текшерилген жайгаштыруу ID',property:'MARINA SMART ичиндеги мейманкана ID',createChallenge:'Байланышты текшерүү',challenge:'Кол коюлуучу билдирүү',expiresAt:'Мөөнөтү',signature:'Ишенимдүү сервердин кол тамгасы (Base64)',confirmLink:'Кол тамганы текшерүү',linked:'Байланыш ырасталды. Жазылуунун абалы жана кирүү укуктары өзгөргөн жок.',challengeResult:'Суроо түзүлдү. Билдирүүнү ишенимдүү MARINA SMART серверине бериңиз.',linkError:'Байланыш четке кагылды',badSignature:'Ишенимдүү сервердин кол тамгасы керек.',hotelError:'Сервер каттоодон баш тартты',searchHelp:'Аты жана абалы боюнча чыпка',adminCatalog:'Каталогду башкаруу',createSku:'Функция кошуу (план)',newPrice:'Жаңы баа версиясы',priceHistory:'Баалардын тарыхы',skuTitle:'Функциянын аты',capability:'Сервер мүмкүнчүлүгү',startPrice:'Баанын башталышы',savePlanned:'PLANNED SKU түзүү',savePrice:'Келечектеги бааны сактоо',skuVersion:'Версия',sourceStatus:'Каталог',configure:'Жазылуунун долбоору',configurationDraft:'Жазылуунун долбоору',draftList:'Долбоорлор тарыхы',draftTitle:'Пакеттин аталышы',selectFunctions:'Сунуш функциялары',saveDraft:'Долбоорду сактоо',draftOnly:'Бул төлөмсүз жана активдешүүсүз коммерциялык долбоор. Келишим же эсеп түзбөйт.',notPublished:'Функция PLANNED абалында, мейманканаларга ачылбайт.',priceChanged:'Жаңы версия сакталды, мурунку баалар өзгөргөн жок.',draftCreated:'Долбоор сакталды, укуктар өзгөргөн жок.',noDrafts:'Долбоор жок',noSelectable:'Алгач жеткиликтүү SKU баалары керек.',draftSettings:'Жазылуу параметрлери',yearPrice:'Айына сом',operationBlocked:'Бул үчүн өзүнчө FLEX QA жана MFA керек.',adminError:'Сервер четке какты',openHistory:'Тарых',monthlyEstimate:'Айлык болжол',draftDatesError:'Долбоордун күндөрүн текшериңиз: башталышы кечээки күндөн эрте эмес, бир жылдан кеч эмес; аягы башталыштан эрте эмес жана 366 күндөн ашпайт.',hotelTabOverview:'Жалпы маалымат',hotelTabFinance:'Каржы',hotelTabUsage:'Колдонуу',hotelTabRelations:'Агенттер жана өнөктөштөр',hotelTabHistory:'Тарых',hotelTabPending:'FLEX QA үчүн маалымат булагы азырынча кошула элек. Бул жерде жасалма көрсөткүчтөр жок.',draftEstimate:'Айына алдын ала сумма (сом)',draftEstimateDisclaimer:'Башталган күнгө карата баалар боюнча болжол. Эсеп, келишим же ырасталган киреше эмес.',draftPriceUnavailable:'Тандалган күнгө ырасталган баа жок. Күндү же модулдарды өзгөртүңүз.',draftSelectModules:'Кошумча модулдарды тандаңыз.',packageType:'Тарифтик сунуштун түрү',packageCustom:'Жеке тариф',sharedTemplate:'Жалпы модулдар шаблону',manualSelection:'Модулдарды кол менен тандоо',publishTemplate:'Курамды жалпы шаблон катары сактоо',templateSaved:'Шаблон сакталды',packageNote:'BASE, BUSINESS жана PREMIUM — сунуштардын аталыштары гана. Модулдар, баалар жана туташтыруу автоматтык дайындалбайт.',packageLabel:'Сунуштун аталышы',packageTitleRequired:'Сунуштун аталышын киргизиңиз.',packageDiscount:'Арзандатуу (%)',packageTrial:'Сыноо мезгили (күн)',packageCustomPrice:'Жеке айлык баа (сом)',packageSave:'Тарифтин версиясын сактоо',packageSaved:'Тарифтик сунуштун версиясы сакталды. Жазылуу иштетилген жок.',packageHistory:'Тарифтердин версияларынын тарыхы',packagePriceOverride:'Жеке баа арзандатуусуз CUSTOM үчүн гана.',onlyFuture:'Баанын күчү көрсөтүлгөн күнү башталат.'},
 en:{partner:'My proposals',financeCenter:'Financial center',frozen:'Frozen',commercial:'COMMERCIAL CONTROL PLANE',warning:'Live payments and payouts are disabled. Hotel PMS data remains untouched.',lang:'Language',login:'Sign in',logout:'Sign out',welcome:'Control center',overview:'Overview',hotels:'Hotels',catalog:'Feature catalog',obligations:'Partner earnings',subscription:'My subscription',earnings:'My earnings',notConfigured:'Isolated QA environment is not configured',configHelp:'Real data requires the dedicated FLEX API and OIDC/MFA. No fictional financial data is displayed.',loginPrompt:'Sign in through the separate platform identity provider to view data.',hotelList:'Hotel registry',search:'Search hotels',hotel:'Hotel',status:'Status',currency:'Currency',actions:'Actions',open:'Open',noHotels:'No hotels registered yet.',back:'All hotels',invoices:'Invoices',invoice:'Invoice number',total:'Amount',due:'Due date',noInvoices:'No invoices',noSubscription:'No active subscription.',planStatus:'Subscription',enforcement:'Enforcement',periodStart:'Period start',periodEnd:'Period end',grace:'Grace period',features:'Published features',sku:'SKU code',price:'Monthly price',noCatalog:'No published features yet',accessDenied:'Access denied',error:'Unable to load data',retry:'Retry',agent:'Sales agent',investor:'Investor',net:'Net earned after reversals',gross:'Gross earned',refunds:'Reversed',paid:'Actually paid out',events:'Entries',notImplemented:'Verified payouts are not yet implemented.',periodDay:'Day',periodWeek:'Week',periodMonth:'Month',role:'Role',billingHold:'BILLING role: payment management remains disabled until separately approved.',readOnly:'Read-only',noData:'No data this period',activeHotels:'Registered hotels',activeSku:'Published features',groups:'Group',sum:'Earnings',helpQa:'Figures come only from FLEX QA APIs—not from PMS or mockups.',ownerHotels:'Your hotels',selected:'Hotel details',openBack:'Back',noSelected:'No assigned hotels',go:'Go',period:'Period',expires:'Expires',count:'Count',noPartners:'No earnings entries',emptyTitle:'No data',addHotel:'Add hotel',createHotel:'Register QA hotel',registerHotel:'Register in QA',name:'Hotel name',cancel:'Cancel',refresh:'Refresh',export:'Export CSV',onlyQa:'Creates a PENDING record in separate FLEX QA only. Does not activate a subscription or modify PMS.',notEnabled:'Hotel onboarding requires isolated FLEX QA and MFA.',created:'Hotel registered in QA',saving:'Saving...',allStatuses:'All statuses',registered:'Registration',qaScope:'Synthetic test data only. Do not use real contracts or payments.',linkHotel:'Link to MARINA SMART',linkTitle:'Verify hotel ownership',linkHelp:'A trusted MARINA SMART deployment signature is required. Creating a challenge never links or activates a subscription.',linkDisabled:'Trusted linking requires isolated FLEX QA and an approved MARINA SMART signer.',deployment:'Trusted deployment ID',property:'Property ID in MARINA SMART',createChallenge:'Request link verification',challenge:'Message to be signed',expiresAt:'Expires',signature:'Trusted deployment signature (Base64)',confirmLink:'Verify signature',linked:'Trusted link verified. Subscription status and access rights are unchanged.',challengeResult:'Verification request created. Hand this message to the trusted MARINA SMART deployment signer.',linkError:'Link verification rejected',badSignature:'The signature must come from a trusted deployment, not a guessed value.',hotelError:'Hotel registration rejected by server',searchHelp:'Filter by name and status',adminCatalog:'Catalog administration',createSku:'Add planned feature',newPrice:'New price version',priceHistory:'Price history',skuTitle:'Feature title',capability:'Server capability',startPrice:'Price effective from',savePlanned:'Create PLANNED SKU',savePrice:'Save future price',skuVersion:'Version',sourceStatus:'Catalog',configure:'Subscription configuration draft',configurationDraft:'New subscription draft',draftList:'Draft version history',draftTitle:'Package title',selectFunctions:'Features to propose',saveDraft:'Save draft',draftOnly:'Commercial proposal only. No payment, subscription activation, entitlement or invoice. Not a signed contract.',notPublished:'New SKU remains PLANNED until separately reviewed and published. It is not available to hotels.',priceChanged:'A new price version was appended; prior history is retained.',draftCreated:'Draft saved. Hotel access remains unchanged.',noDrafts:'No drafts yet',noSelectable:'Approved AVAILABLE SKUs with effective prices are required first.',draftSettings:'Subscription configuration',yearPrice:'Monthly KGS',operationBlocked:'Catalog administration requires isolated FLEX QA and verified admin MFA.',adminError:'Backend rejected the request',openHistory:'History',monthlyEstimate:'Estimated monthly KGS',draftDatesError:'Check draft dates: start no earlier than yesterday and within a year; end no earlier than start and at most 366 days later.',hotelTabOverview:'Overview',hotelTabFinance:'Finances',hotelTabUsage:'Usage',hotelTabRelations:'Agents and partners',hotelTabHistory:'History',hotelTabPending:'This data source is not connected to FLEX QA yet. No figures are fabricated.',draftEstimate:'Estimated monthly total (KGS)',draftEstimateDisclaimer:'Estimate from available prices effective on start date; not an invoice, contract, or received revenue.',draftPriceUnavailable:'No verified effective price for the selected date. Change the date or selected modules.',draftSelectModules:'Select additional modules.',packageType:'Tariff proposal type',packageCustom:'Custom',sharedTemplate:'Shared module template',manualSelection:'Select modules manually',publishTemplate:'Save modules as shared template',templateSaved:'Template saved',packageNote:'BASE, BUSINESS and PREMIUM are proposal labels only. No modules, prices or activation are automatically assigned.',packageLabel:'Proposal title',packageTitleRequired:'Enter a proposal title.',packageDiscount:'Discount (%)',packageTrial:'Trial period (days)',packageCustomPrice:'Custom monthly price (KGS)',packageSave:'Save tariff version',packageSaved:'Tariff proposal version saved. Subscription not activated.',packageHistory:'Tariff version history',packagePriceOverride:'A custom price is permitted only for CUSTOM without a percentage discount.',onlyFuture:'Price becomes effective only on the selected future date.'}
};
const main=document.getElementById('content'), nav=document.getElementById('nav');

/* Separate Better Auth identity sign-in. This never authorizes FLEX API,
 * assigns a role, produces a JWT or marks MFA complete based on browser state.
 */
for(const [locale,copy] of Object.entries({"ru":{"qaDemo":"Тестовая среда","qaReadonly":"Среда QA","footerBrand":"MARINA SMART FLEX · Коммерческое управление","footerFrozen":"Платежи, QR и выплаты отключены","theme":"Переключить тему","loading":"Загрузка","navigation":"Навигация","controlPlane":"Центр коммерческого управления","authRequired":"Требуется вход","noLiveData":"Тестовая среда не подключена"},"kg":{"qaDemo":"Сыноо чөйрөсү","qaReadonly":"QA чөйрөсү","footerBrand":"MARINA SMART FLEX · Коммерциялык башкаруу","footerFrozen":"Төлөмдөр, QR жана которуулар өчүрүлгөн","theme":"Теманы алмаштыруу","loading":"Жүктөлүүдө","navigation":"Навигация","controlPlane":"Коммерциялык башкаруу борбору","authRequired":"Кирүү талап кылынат","noLiveData":"Сыноо чөйрөсү туташкан эмес"},"en":{"qaDemo":"Test environment","qaReadonly":"QA environment","footerBrand":"MARINA SMART FLEX · Commercial management","footerFrozen":"Payments, QR and payouts disabled","theme":"Switch theme","loading":"Loading","navigation":"Navigation","controlPlane":"Commercial management center","authRequired":"Sign-in required","noLiveData":"Test environment not connected"}})) Object.assign(translations[locale],copy);
const identityCopy={
 ru:{heading:'Вход в MARINA SMART FLEX',email:'Электронная почта',password:'Пароль',signIn:'Продолжить',mfa:'Код из приложения-аутентификатора',verify:'Подтвердить код',onlyIdentity:'Вход в учётную запись не предоставляет доступ SUPER ADMIN. Права откроются только после проверенного MFA и серверного подтверждения роли.',signedIn:'Почта подтверждена, но доступ к кабинету ещё не выдан сервером. Выйдите и войдите снова, если сессия устарела.',signOut:'Выйти из учётной записи',failed:'Не удалось подтвердить учётную запись',disabled:'Вход ещё не настроен',totpHint:'Введите шесть цифр из приложения-аутентификатора.'},
 kg:{heading:'MARINA SMART FLEX системасына кирүү',email:'Электрондук почта',password:'Сырсөз',signIn:'Улантуу',mfa:'Аутентификатор колдонмосундагы код',verify:'Кодду ырастоо',onlyIdentity:'Каттоо эсебине кирүү SUPER ADMIN укугун бербейт. Укук MFA жана серверде роль текшерилгенден кийин гана берилет.',signedIn:'Каттоо эсебиңиз ырасталды, бирок кабинетке кирүүгө сервер али уруксат берген жок. Сессия эскирсе, чыгып кайра кириңиз.',signOut:'Каттоо эсебинен чыгуу',failed:'Каттоо эсеби ырасталган жок',disabled:'Кирүү али жөндөлө элек',totpHint:'Аутентификатор колдонмосундагы алты орундуу кодду киргизиңиз.'},
 en:{heading:'Sign in to MARINA SMART FLEX',email:'Email',password:'Password',signIn:'Continue',mfa:'Authenticator code',verify:'Verify code',onlyIdentity:'Signing in does not grant SUPER ADMIN access. Commercial permissions require verified MFA and a server-authorized role.',signedIn:'Identity verified, but the server has not granted dashboard access. Sign out and sign in again if the session is stale.',signOut:'Sign out of identity',failed:'Unable to verify identity',disabled:'Identity sign-in is not configured yet',totpHint:'Enter the six-digit code from your authenticator app.'}
};
const recoveryCopy={"ru":{"forgot":"Забыли пароль?","resetTitle":"Восстановление пароля","send":"Отправить ссылку","sent":"Если аккаунт существует, письмо с инструкцией будет отправлено.","back":"Вернуться ко входу","newPassword":"Новый пароль","confirm":"Повторите пароль","save":"Сохранить пароль","done":"Пароль изменён. Войдите снова.","mismatch":"Пароли не совпадают.","error":"Не удалось выполнить операцию. Повторите попытку или обратитесь в поддержку."},"kg":{"forgot":"Сырсөздү унуттуңузбу?","resetTitle":"Сырсөздү калыбына келтирүү","send":"Шилтемени жөнөтүү","sent":"Каттоо эсеби бар болсо, нускама электрондук почтага жөнөтүлөт.","back":"Кирүү бетине кайтуу","newPassword":"Жаңы сырсөз","confirm":"Сырсөздү кайталаңыз","save":"Сырсөздү сактоо","done":"Сырсөз өзгөртүлдү. Кайра кириңиз.","mismatch":"Сырсөздөр дал келбейт.","error":"Аракет аткарылган жок. Кайра аракет кылыңыз же колдоо кызматына кайрылыңыз."},"en":{"forgot":"Forgot password?","resetTitle":"Reset password","send":"Send reset link","sent":"If the account exists, recovery instructions will be sent.","back":"Back to sign in","newPassword":"New password","confirm":"Confirm password","save":"Save password","done":"Password changed. Please sign in again.","mismatch":"Passwords do not match.","error":"Unable to complete the request. Try again or contact support."}};
for(const [lang,copy] of Object.entries({
 ru:{invalidLink:'Ссылка недействительна или уже использована. Запросите новую ссылку восстановления.',passwordPolicy:'Пароль должен содержать от 12 до 128 символов.',tooMany:'Слишком много попыток. Повторите через минуту.',unavailable:'Сервис восстановления временно недоступен. Повторите позже.'},
 kg:{invalidLink:'Шилтеме жараксыз же колдонулган. Жаңы шилтеме сураңыз.',passwordPolicy:'Сырсөз 12–128 белгиден турушу керек.',tooMany:'Аракеттер өтө көп. Бир мүнөттөн кийин кайталаңыз.',unavailable:'Калыбына келтирүү кызматы убактылуу жеткиликсиз.'},
 en:{invalidLink:'This link is invalid or has already been used. Request a new reset link.',passwordPolicy:'Use a password between 12 and 128 characters.',tooMany:'Too many attempts. Retry in one minute.',unavailable:'Password recovery is temporarily unavailable. Try again later.'}
}))Object.assign(recoveryCopy[lang],copy);
const recoveryText=k=>(recoveryCopy[state.lang]||recoveryCopy.ru)[k];
function recoveryFailure(error,resetting){
 const code=error?.identityCode;
 if(error?.status===429)return 'tooMany';
 if(error?.status>=500)return 'unavailable';
 if(resetting&&['INVALID_TOKEN','TOKEN_EXPIRED','INVALID_RESET_TOKEN','RESET_PASSWORD_TOKEN_EXPIRED'].includes(code))return 'invalidLink';
 if(resetting&&['PASSWORD_TOO_SHORT','PASSWORD_TOO_LONG','INVALID_PASSWORD','PASSWORD_VALIDATION_FAILED'].includes(code))return 'passwordPolicy';
 return 'error';
}
let recoveryToken=new URLSearchParams(location.hash.slice(1)).get('reset');
if(recoveryToken)history.replaceState(null,'',location.pathname+location.search);
function recoveryPanel(){
 const t=recoveryText;
 const resetting=state.identityStep==='reset';
 const field=(name,label,type,attrs='')=>'<label>'+safe(label)+'<input name="'+name+'" type="'+type+'" '+attrs+' required></label>';
 return '<section class="panel gold identity-card"><h2>'+safe(t('resetTitle'))+'</h2><form id="flex-recovery-form">'+(resetting?field('password',t('newPassword'),'password','minlength="12" maxlength="128" autocomplete="new-password"')+field('confirm',t('confirm'),'password','minlength="12" maxlength="128" autocomplete="new-password"'):field('email',identityText('email'),'email','maxlength="254" autocomplete="email"'))+'<button class="primary" type="submit">'+safe(t(resetting?'save':'send'))+'</button></form>'+(state.recoveryMessage?'<p role="status">'+safe(t(state.recoveryMessage))+'</p>':'')+'<button class="subtle" type="button" data-recovery-back="1">'+safe(t('back'))+'</button></section>';
}
async function submitRecovery(form){
 const btn=form.querySelector('button[type=submit]');btn.disabled=true;
 try{
  if(state.identityStep==='reset'){
   if(form.elements.password.value!==form.elements.confirm.value){state.recoveryMessage='mismatch';render();return;}
   if(!recoveryToken){state.identityStep='forgot';state.recoveryMessage='invalidLink';return;}
   await identityRequest('reset-password',{token:recoveryToken,newPassword:form.elements.password.value});
   recoveryToken=null;state.identityStep='email';state.recoveryMessage='done';
  }else{await identityRequest('request-password-reset',{email:form.elements.email.value.trim(),redirectTo:location.origin+'/'});state.recoveryMessage='sent';}
 }catch(error){state.recoveryMessage=recoveryFailure(error,state.identityStep==='reset');if(state.recoveryMessage==='invalidLink'){recoveryToken=null;state.identityStep='forgot';}}finally{btn.disabled=false;render();}
}
function identityText(key){return (identityCopy[state.lang]||identityCopy.ru)[key];}
async function identityRequest(endpoint,body){
 const response=await fetch('/api/identity/'+endpoint,{
   method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   signal:AbortSignal.timeout(20000),
   headers:{'Content-Type':'application/json','Accept':'application/json'},
   body:JSON.stringify(body)
 });
 const payload=await response.json().catch(()=>({}));
 if(!response.ok){
   const error=Error('IDENTITY_REJECTED');
   error.status=response.status;
   error.identityCode=typeof payload.code==='string'?payload.code:'';
   throw error;
 }
 return payload;
}
async function identitySession(){
 try {
   const response=await fetch('/api/identity/get-session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
   return response.ok?await response.json():null;
 } catch{return null;}
}
async function submitIdentityForm(form){
 const btn=form.querySelector('button[type="submit"]');
 if(btn)btn.disabled=true;
 try{
   if(form.id==='flex-identity-signin'){
     const data=await identityRequest('sign-in/email',{
       email:String(form.elements.email.value||'').trim(),
       password:String(form.elements.password.value||'')
     });
     form.elements.password.value='';
     if(data.platform_session){location.replace('/');return;}
     state.identityStep=data.twoFactorRedirect===true?'totp':'session';
   }else if(form.id==='flex-identity-totp'){
     const code=String(form.elements.code.value||'').trim();
     if(!/^\d{6}$/.test(code))throw Error('INVALID_TOTP_CODE');
     const result=await identityRequest('two-factor/verify-totp',{code,trustDevice:false});
     if(result.platform_session===true){location.replace('/');return;}
     form.elements.code.value='';
     state.identityStep='session';
   }
   state.identityError='';
   state.identitySession=await identitySession();
   // Never set state.me: platform authorization is separate from identity.
   render();
 }catch{
   state.identityError=identityText('failed');
   if(btn)btn.disabled=false;
   render();
 }
}
function cabinetAccessNotice(status){
 const l=({ru:{missing:'Коммерческая сессия отсутствует или истекла. Повторите проверку доступа; если сессия истекла, потребуется вход.',denied:'Сервер не подтвердил права на кабинет. Смена пароля не требуется.',unavailable:'Сервис кабинета временно недоступен. Повторите проверку доступа без смены пароля.',pending:'Вход в учётную запись подтверждён, доступ к кабинету ещё не получен.',retry:'Повторить проверку доступа'},kg:{missing:'Коммерциялык сессия жок же мөөнөтү бүткөн. Кирүү укугун кайра текшериңиз; сессиянын мөөнөтү бүтсө, кайра кириңиз.',denied:'Сервер кабинетке кирүү укугун ырастаган жок. Сырсөздү өзгөртүү талап кылынбайт.',unavailable:'Кабинет кызматы убактылуу жеткиликсиз. Сырсөздү өзгөртпөй кайра текшериңиз.',pending:'Катт…78954 tokens truncated…payable_kg!==null||r.payouts_enabled!==false||r.legal_signature_verified!==false||!['day','week','month'].includes(period)||!/^\d{4}-\d{2}-\d{2}$/.test(r.as_of||''))throw Error('INVALID_PARTNER_STATEMENT');
 const end=r.as_of,anchor=new Date(end+'T00:00:00Z');
 if(!Number.isFinite(anchor.getTime())||anchor.toISOString().slice(0,10)!==end)throw Error('INVALID_PARTNER_STATEMENT');
 if(period==='week')anchor.setUTCDate(anchor.getUTCDate()-(anchor.getUTCDay()+6)%7);
 if(period==='month')anchor.setUTCDate(1);
 const start=anchor.toISOString().slice(0,10),formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit'});
 const localDay=value=>{const d=new Date(value);if(typeof value!=='string'||!Number.isFinite(d.getTime()))throw Error('INVALID_PARTNER_STATEMENT');const p=formatter.formatToParts(d);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');};
 if(!Array.isArray(r.proposals)||!Array.isArray(r.contract_events)||!Array.isArray(r.financial_events))throw Error('INVALID_PARTNER_STATEMENT');
 const ids=new Set(r.proposals.map(p=>p.id)),documented=new Set(r.contract_events.filter(d=>d.action==='RECORD_DOCUMENT').map(d=>d.proposal_id));
 if(ids.size!==r.proposals.length||r.financial_events.some(e=>!ids.has(e.proposal_id)||!documented.has(e.proposal_id)))throw Error('INVALID_PARTNER_STATEMENT');
 const total={opening:0n,gross:0n,reversed:0n,paid:0n,closing:0n,payable:0n,recoverable:0n,events:0},rows=[];
 for(const p of r.proposals.filter(p=>documented.has(p.id))){
  const all=r.financial_events.filter(e=>e.proposal_id===p.id).sort((a,b)=>a.revision-b.revision),days=all.map(e=>localDay(e.created_at));
  if(all.some((e,i)=>e.revision!==i+1||days[i]>end||(i>0&&days[i]<days[i-1])))throw Error('INVALID_PARTNER_STATEMENT');
  const old=partnerJournalAmounts(all.filter((e,i)=>days[i]<start)),current=partnerJournalAmounts(all);
  const row={opening:old.balance,gross:current.gross-old.gross,reversed:current.reversed-old.reversed,paid:current.paid-old.paid,closing:current.balance,payable:current.balance>0n?current.balance:0n,recoverable:current.balance<0n?-current.balance:0n,events:days.filter(d=>d>=start).length};
  if(row.opening+row.gross-row.reversed-row.paid!==row.closing)throw Error('INVALID_PARTNER_STATEMENT');
  for(const k of Object.keys(total))total[k]+=row[k];
  rows.push({id:p.id,hotel:p.hotel_name_snapshot,title:p.title,revision:p.revision,...Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof v==='bigint'?partnerCentsText(v):v]))});
 }
 return {period,start,end,rows,...Object.fromEntries(Object.entries(total).map(([k,v])=>[k,typeof v==='bigint'?partnerCentsText(v):v]))};
}
function partnerStatementLabels(){
 return ({ru:{title:'Сводка по договорам за период',opening:'Входящий тестовый остаток',closing:'Исходящий тестовый остаток',payable:'Остатки к выплате (QA)',recoverable:'Остатки к возврату (QA)',note:'Положительные и отрицательные остатки разных договоров не взаимозачитываются. Реальные обязательства и выплаты не подтверждены.'},kg:{title:'Мезгил боюнча келишимдердин жыйынтыгы',opening:'Баштапкы тесттик калдык',closing:'Акыркы тесттик калдык',payable:'Төлөнүүчү калдыктар (QA)',recoverable:'Кайтарылуучу калдыктар (QA)',note:'Ар башка келишимдердин оң жана терс калдыктары өз ара эсептешилбейт. Чыныгы милдеттенмелер жана төлөмдөр ырасталган эмес.'},en:{title:'Period contract statement',opening:'Opening test balance',closing:'Closing test balance',payable:'Test payable balances',recoverable:'Test recoverable balances',note:'Positive and negative balances from different contracts are not offset. Actual liabilities and payouts remain unverified.'}})[state.lang];
}
function partnerStatementPanel(report){
 const l=partnerStatementLabels(),f=partnerFinanceLabels(),m=v=>safe(v)+' KGS',cols=[t('hotel'),t('skuVersion'),l.opening,f.ACCRUAL,f.REVERSAL,f.TEST_PAYOUT,l.closing,l.payable,l.recoverable,t('events')];
 return '<section class="panel"><h2>'+safe(l.title)+'</h2><p>'+safe(report.start)+' — '+safe(report.end)+'</p>'+info(l.note,'info')+'<div class="grid two">'+kv(l.opening,m(report.opening))+kv(f.ACCRUAL,m(report.gross))+kv(f.REVERSAL,m(report.reversed))+kv(f.TEST_PAYOUT,m(report.paid))+kv(l.closing,m(report.closing))+kv(l.payable,m(report.payable))+kv(l.recoverable,m(report.recoverable))+'</div>'+(report.rows.length?table(cols,report.rows.map(x=>'<tr><td>'+safe(x.hotel)+'</td><td>'+safe(x.title)+' · v'+safe(x.revision)+'</td>'+['opening','gross','reversed','paid','closing','payable','recoverable'].map(k=>'<td>'+m(x[k])+'</td>').join('')+'<td>'+safe(x.events)+'</td></tr>'))+ '<button type="button" class="outline" data-partner-statement-export="'+safe(JSON.stringify({...report,subject:state.me?.subject_id,serial:state.serial}))+'">'+safe(t('export'))+'</button>':empty(t('noData')))+'</section>';
}
async function savePartnerProposal(form){
 const b=form.querySelector('button'),status=form.querySelector('[role=status]'),admin=state.me?.subject_id;
 const current=()=>form.isConnected&&state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&!!admin&&state.me?.subject_id===admin;
 if(b.disabled||!current())return;
 const d=new FormData(form),subject=String(d.get('partner_subject_id')||''),hotel=String(d.get('hotel_id')||''),title=String(d.get('title')||'').trim(),terms=String(d.get('terms_text')||'').trim();
 if(!subject||!hotel||title.length<2||title.length>120||terms.length<2||terms.length>2000){status.textContent=partnerOperationLabels().invalid;return;}
 b.disabled=true;
 try{
  const revision=partnerProposalRevision(JSON.parse(form.dataset.revisions),subject,hotel);
  if(!Number.isInteger(revision)||revision<0||revision>2147483646)throw Error(contractBalancesLabels().scope);
  const result=await saveQaCatalogAction('partner-proposals',{partner_subject_id:subject,hotel_id:hotel,expected_revision:revision,title,terms_text:terms});
  if(!current())return;
  if(!result?.id||result.partner_subject_id!==subject||result.hotel_id!==hotel||result.revision!==revision+1||result.title!==title||result.terms_text!==terms||result.payouts_enabled!==false)throw Error(contractBalancesLabels().scope);
  await render();
 }catch(e){if(current())status.textContent=e.status===409?partnerOperationLabels().stale:e.message;}finally{if(current())b.disabled=false;}
}
async function partner(){
 const subject=state.me?.subject_id,period=state.period,serial=state.serial;
 const freezeBadge=frozenFinanceBadge();
 if(state.me?.role!=='PARTNER'||!subject)throw Error(t('accessDenied'));
 const l=partnerProposalLabels(),r=await api('/v1/partner/me/proposals');
 if(state.view!=='partner'||state.me?.role!=='PARTNER'||state.me?.subject_id!==subject||state.period!==period||state.serial!==serial)return '';
 if(r.role!=='PARTNER'||r.payouts_enabled!==false||r.legal_signature_verified!==false||!Array.isArray(r.proposals)||!Array.isArray(r.contract_events)||!Array.isArray(r.financial_events)||r.proposals.some(p=>p.partner_subject_id!==subject||!p.id))throw Error(contractBalancesLabels().scope);
 const ids=new Set(r.proposals.map(p=>p.id));
 if(ids.size!==r.proposals.length||[...r.contract_events,...r.financial_events].some(e=>!ids.has(e.proposal_id)))throw Error(contractBalancesLabels().scope);
 return heading(l.title,t('helpQa'))+freezeBadge+toolbar(false)+periodButtons()+partnerStatementPanel(partnerPeriodStatement(r,period))+info(l.note,'info')+'<section class="panel">'+partnerProposalTable(r.proposals||[],false,r.contract_events||[])+'<div class="grid two">'+kv(t('paid'),l.unknown)+kv(t('obligations'),l.unknown)+'</div></section>'+partnerContractPanel(r)+partnerFinancePanel(r);
}
function participantAdminLabels(){
 return ({ru:{title:'Управление коммерческими участниками',all:'Все',agents:'Агенты продаж',investors:'Инвесторы',partners:'Партнёры',total:'Всего в реестре',active:'Активные записи',disabled:'Неактивные записи',note:'Статус коммерческой записи не подтверждает вход пользователя или фактические выплаты.'},kg:{title:'Коммерциялык катышуучуларды башкаруу',all:'Баары',agents:'Сатуу агенттери',investors:'Инвесторлор',partners:'Өнөктөштөр',total:'Реестрдеги жалпы саны',active:'Активдүү жазуулар',disabled:'Активдүү эмес жазуулар',note:'Коммерциялык жазуунун абалы колдонуучунун кирүүсүн же чыныгы төлөмдөрдү ырастабайт.'},en:{title:'Manage commercial participants',all:'All',agents:'Sales agents',investors:'Investors',partners:'Partners',total:'Registry total',active:'Active records',disabled:'Inactive records',note:'Commercial record status does not verify user sign-in or actual payouts.'}})[state.lang];
}
function participantAdminTabs(selected){
 const l=participantAdminLabels();
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+'<div class="period" role="group" aria-label="'+safe(l.title)+'">'+['all','agents','investors','partners'].map(k=>'<button type="button" data-participant-tab="'+k+'" class="'+(selected===k?'active':'')+'" aria-pressed="'+String(selected===k)+'">'+safe(l[k])+'</button>').join('')+'</div></section>';
}
function participantRosterCounts(records,type){
 if(!Array.isArray(records)||!['agents','investors','partners'].includes(type))throw Error('INVALID_PARTICIPANT_ROSTER');
 const key=r=>type==='agents'?r.agent_id:type==='investors'?r.id:r.subject_id;
 if(records.some(r=>!r||typeof key(r)!=='string'||!key(r)||(type==='partners'?typeof r.active!=='boolean':!['ACTIVE','DISABLED'].includes(r.status)))||new Set(records.map(key)).size!==records.length)throw Error('INVALID_PARTICIPANT_ROSTER');
 const active=records.filter(r=>type==='partners'?r.active:r.status==='ACTIVE').length;
 return {total:records.length,active,disabled:records.length-active};
}
function participantRosterSummary(records,type){
 const l=participantAdminLabels(),r=participantRosterCounts(records,type);
 return '<div class="grid spacing-top">'+metric(l.total,r.total)+metric(l.active,r.active)+metric(l.disabled,r.disabled)+'</div>';
}
async function obligations(){
 const period=state.period,subject=state.me?.subject_id,serial=state.serial,selected=state.participantTab||'all';
 if(state.me?.role!=='SUPER_ADMIN'||!subject)throw Error(t('accessDenied'));
 const freezeBadge=frozenFinanceBadge();
 const current=()=>state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&state.serial===serial&&state.period===period&&(state.participantTab||'all')===selected;
 const r=await api('/v1/platform/partner-earnings-summary?period='+period);
 if(!current())return '';
 const enabled=state.status?.qa_catalog_admin_enabled;
 const sections=enabled?await Promise.all([
  ...(selected==='all'||selected==='agents'?[agentEmploymentPanel().catch(e=>info(participantAdminLabels().agents+': '+e.message,'error'))]:[]),
  ...(selected==='all'||selected==='investors'?[investorPlanAdminPanel().catch(e=>info(participantAdminLabels().investors+': '+e.message,'error'))]:[]),
  ...(selected==='all'||selected==='partners'?[partnerProposalAdminPanel().catch(e=>info(participantAdminLabels().partners+': '+e.message,'error'))]:[])
 ]):[];
 if(!current())return '';
 return heading(t('obligations'),t('helpQa'))+freezeBadge+toolbar()+periodButtons()+'<section class="panel spacing-top">'+earningsSummary(r)+'</section>'+(enabled?participantAdminTabs(selected)+sections.join(''):'')+info(t('notImplemented'));
}
function participantDetails(r){
 const l=({ru:{hotels:'История коммерческой атрибуции',modules:'Закреплённые модули',contracts:'Версии инвестиционных договоров',capital:'Вклад по договору',share:'Доля (%)',history:'История начислений',date:'Дата',accrual:'Начисление',reversal:'Сторно',more:'Показаны последние 100 операций за период.',unverified:'Фактические выплаты и остаток обязательств пока не подтверждаются банковскими данными.'},kg:{hotels:'Коммерциялык байланыш тарыхы',modules:'Бекитилген модулдар',contracts:'Инвестициялык келишимдердин версиялары',capital:'Келишим боюнча салым',share:'Үлүш (%)',history:'Эсептөөлөрдүн тарыхы',date:'Күн',accrual:'Эсептөө',reversal:'Жокко чыгаруу',more:'Мезгилдин акыркы 100 операциясы көрсөтүлдү.',unverified:'Чыныгы төлөмдөр жана милдеттенмелер банк маалыматы менен ырастала элек.'},en:{hotels:'Commercial attribution history',modules:'Attributed modules',contracts:'Investment contract versions',capital:'Contract principal',share:'Share (%)',history:'Earnings history',date:'Date',accrual:'Accrual',reversal:'Reversal',more:'Latest 100 entries in the period.',unverified:'Actual payouts and outstanding obligations are not yet bank-verified.'}})[state.lang];
 const h=r.assigned_hotels||[],c=r.contracts||[],e=r.history||[];
 const body=r.role==='SALES_AGENT'?'<section class="panel"><h2>'+safe(l.hotels)+'</h2>'+(h.length?table([t('hotel'),t('status'),l.modules,l.date],h.map(x=>'<tr><td>'+safe(x.display_name)+'</td><td>'+safe(commercialStatusLabel(x.status))+'</td><td>'+safe(x.attributed_modules)+'</td><td>'+safe(date(x.attributed_at))+'</td></tr>')):empty(t('noData')))+'</section>':'<section class="panel"><h2>'+safe(l.contracts)+'</h2>'+(c.length?table([t('invoice'),t('skuVersion'),l.capital,l.share,t('periodStart')],c.map(x=>'<tr><td>'+safe(x.contract_key)+'</td><td>'+safe(x.version)+'</td><td>'+money(x.principal,'KGS')+'</td><td>'+safe(x.share_bps/100)+'%</td><td>'+safe(x.effective_from)+'</td></tr>')):empty(t('noData')))+'</section>';
 return body+'<section class="panel"><h2>'+safe(l.history)+'</h2>'+(e.length?table([l.date,t('hotel'),t('sku'),t('status'),t('total')],e.map(x=>'<tr><td>'+safe(date(x.recognized_at))+'</td><td>'+safe(x.hotel_id)+'</td><td>'+safe(x.sku)+'</td><td>'+safe(x.entry_type==='ACCRUAL'?l.accrual:l.reversal)+'</td><td>'+money(x.amount,'KGS')+'</td></tr>')):empty(t('noData')))+(r.history_truncated?info(l.more,'info'):'')+'</section>'+info(l.unverified,'info');
}
async function earnings(){
 const role=state.me?.role,subject=state.me?.subject_id,period=state.period;
 if(!['SALES_AGENT','INVESTOR'].includes(role))throw Error(t('accessDenied'));
 const r=await api('/v1/partner/me/earnings?period='+period);
 if(state.me?.role!==role||state.me?.subject_id!==subject||state.period!==period||state.view!=='earnings')return '';
 if(r.role!==role||r.period!==period||r.currency!=='KGS'||(role==='SALES_AGENT'&&!agentStatementReconciles(r)))throw Error(contractBalancesLabels().scope);
 return heading(state.me.role==='INVESTOR'?t('investor'):t('agent'),t('helpQa'))+frozenFinanceBadge()+toolbar()+periodButtons()+'<div class="grid spacing-top">'+
 metric(t('gross'),money(r.accrued_gross_kg),'cyan-text')+metric(t('refunds'),money(r.reversed_kg))+
 metric(t('net'),money(r.net_accrued_kg),'gold-text')+metric(t('paid'),money(r.actual_paid_kg))+'</div>'+
 '<section class="panel"><h2>'+safe(t('earnings'))+'</h2><div class="grid two">'+kv(t('events'),r.events)+kv(t('role'),r.role)+'</div></section>'+agentTermsPanel(r)+agentStatementPanel(r)+ownInvestorPlans(r)+participantDetails(r)+info(t('notImplemented'))+info(qaFinancialProvenance(r.data_provenance||'QA_ONLY'),'info');
}
async function subscription(){
 const hotels=state.me?.hotels||[];
 if(!hotels.length)return heading(t('subscription'))+empty(t('noSelected'));
 if(!state.hotelId||!hotels.includes(state.hotelId))state.hotelId=hotels[0];
 const buttons=hotels.length>1?'<div class="formbar">'+hotels.map(id=>'<button class="outline" data-hotel="'+safe(id)+'" type="button">'+safe(id.slice(0,8))+'</button>').join('')+'</div>':'';
 const details=await hotelDetail();return buttons+details;
}
async function render(){
 const serial=++state.serial;
 renderNav();
 if(!state.me){showLogin();return;}
 main.innerHTML='<div class="skeleton" aria-label="'+safe(t('loading'))+'"></div>';
 try{const views={overview,'finance-center':financeCenter,'billing-hold':billingHold,'access-roster':accessRoster,hotels:hotelList,catalog,'catalog-new':skuForm,'catalog-price':futurePriceForm,'catalog-versions':versionsPage,'subscription-draft':subscriptionDraftForm,obligations,hotel:hotelDetail,'hotel-new':registrationForm,'hotel-link':linkWizard,subscription,earnings,partner,profile};const html=await (views[state.view]||overview)();if(serial!==state.serial)return;main.innerHTML=html;if(state.view==='hotels')filterHotelRows();}
 catch(err){if(serial===state.serial)errorPage(err);}
}
async function start(){
 document.documentElement.lang=state.lang==='kg'?'ky':state.lang;
 document.getElementById('lang').value=state.lang;
 document.body.classList.toggle('light',state.theme==='light');
 try {const r=await fetch('/api/status',{cache:'no-store'});state.status=await r.json();}catch{state.status={configured:false};}
 state.me=null;state.platformAccessStatus=null;
 if(state.status.configured){try{state.me=await api('/v1/me');}catch(e){state.platformAccessStatus=Number.isInteger(e.status)?e.status:503;}}
 else state.platformAccessStatus=503;
 state.identitySession=state.status.identity_ready?await identitySession():null;
 if(state.me){const role=state.me.role;state.view=role==='SUPER_ADMIN'?'overview':role==='HOTEL_OWNER'?'subscription':role==='BILLING'?'billing-hold':role==='PARTNER'?'partner':'earnings';if(role==='HOTEL_OWNER')state.hotelTab='subscription';}
 render();
}
nav.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){state.view=b.dataset.view;state.hotelId=null;state.search='';if(state.me?.role==='HOTEL_OWNER'&&state.view==='subscription')state.hotelTab='subscription';render();}});
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-workflow-journal')){if(b.hasAttribute('data-finance-hotel'))state.hotelId=b.dataset.financeHotel;openHotelWorkflow(b,'finance');return;}
 if(b.hasAttribute('data-workflow-plan')){openHotelWorkflow(b,'subscription');return;}
 if(b.hasAttribute('data-workflow-offer')){const hotel=state.hotelId;state.hotelTab='subscription';render().then(()=>{if(state.hotelId===hotel&&state.hotelTab==='subscription')main.querySelector('#hotel-commercial-offer')?.scrollIntoView({block:'start',behavior:'smooth'});});return;}
 if(b.hasAttribute('data-issued-invoice')){openIssuedInvoice(b);return;}
 if(b.hasAttribute('data-finance-hotel')){state.hotelId=b.dataset.financeHotel;state.hotelTab='finance';state.view='hotel';render();return;}
 if(b.hasAttribute('data-finance-report-all')){exportAllHotelFinance(b);return;}
 if(b.hasAttribute('data-finance-report')){
  if(!b.isConnected||state.view!=='finance-center'||state.me?.role!=='SUPER_ADMIN')return;
  const report=JSON.parse(b.dataset.financeReport);
  if(report.subject!==state.me?.subject_id||report.offset!==(state.financeOffset||0)||!Array.isArray(report.columns)||!Array.isArray(report.rows))return;
  saveCsv('FLEX-QA-hotel-finance-'+String(report.offset),report.columns,report.rows);return;
 }
 if(b.hasAttribute('data-finance-offset')){state.financeOffset=Number(b.dataset.financeOffset);render();return;}
 if(b.hasAttribute('data-tariff-analytics-export')){
  if(!b.isConnected||state.me?.role!=='SUPER_ADMIN'||state.view!=='overview')return;
  const r=JSON.parse(b.dataset.tariffAnalyticsExport);
  if(r.subject!==state.me?.subject_id||r.serial!==state.serial||r.period!==state.period||!Array.isArray(r.rows))return;
  saveCsv('FLEX-QA-tariffs-'+r.asOf,['QA ONLY','As of Bishkek','Tariff','Current terms','Current hotels','Scheduled','Expired','Grace','Expired grace','Suspended','Cancelled','Monthly equivalent','Annualized equivalent','Currency','Provenance'],r.rows.map(row=>['QA_ONLY',r.asOf,...row,'KGS','QA_ONLY_NOT_BANK_RECONCILED']));return;
 }
 if(b.hasAttribute('data-participant-analytics-export')){
  if(!b.isConnected||state.me?.role!=='SUPER_ADMIN'||state.view!=='overview')return;
  const r=JSON.parse(b.dataset.participantAnalyticsExport);
  if(r.subject!==state.me?.subject_id||r.serial!==state.serial||r.period!==state.period||!Array.isArray(r.rows))return;
  saveCsv('FLEX-QA-participant-'+r.start+'_'+r.end,['QA ONLY','Period start','Period end','Journal','Metric','Amount','Currency','Provenance'],r.rows.map(row=>['QA_ONLY',r.start,r.end,...row,'KGS','QA_ONLY_NOT_BANK_RECONCILED']));return;
 }
 if(b.hasAttribute('data-analytics-export')){
  if(!b.isConnected||state.me?.role!=='SUPER_ADMIN'||state.view!=='overview')return;
  const report=JSON.parse(b.dataset.analyticsExport);
  if(report.subject!==state.me?.subject_id||report.period!==state.period||report.serial!==state.serial||!Array.isArray(report.columns)||!Array.isArray(report.rows))return;
  saveCsv('FLEX-QA-cash-expenses-'+report.period+'-'+report.start+'-'+report.end,report.columns,report.rows);return;
 }
 if(b.hasAttribute('data-investor-schedule-export')){
  const form=b.closest('.investment-projection-form');
  if(!b.isConnected||!form?.isConnected)return;
  const report=JSON.parse(b.dataset.investorScheduleExport),role=form.dataset.admin==='1'?'SUPER_ADMIN':'INVESTOR',view=role==='SUPER_ADMIN'?'obligations':'earnings';
  if(state.me?.role!==role||state.view!==view||report.role!==role||report.view!==view||report.subject!==state.me?.subject_id||report.period!==state.period||!Array.isArray(report.rows)||!report.scenario||!['plan_id','monthly_revenue','start_month','elapsed_months'].every(k=>String(form.elements[k].value)===report.scenario[k]))return;
  const rows=report.rows,l=investorScheduleLabels();
  saveCsv('FLEX-QA-investment-forecast',['FORECAST ONLY',l.month,t('status'),l.share,l.principal,l.bonus,l.remaining,l.cumulative],rows.map(x=>['FORECAST_ONLY',x.month,x.stage,x.share_before_cap,x.principal_payment,x.bonus_payment,x.principal_remaining,x.cumulative_received]));return;
 }
 if(b.hasAttribute('data-billing-export')){
  if(!b.isConnected||state.me?.role!=='BILLING'||state.view!=='billing-hold')return;
  const x=JSON.parse(b.dataset.billingExport);
  if(x.subject!==state.me?.subject_id||x.serial!==state.serial||!state.me.hotels?.includes(x.hotel)||b.closest('.panel')?.querySelector('[data-billing-hotel]')?.value!==x.hotel||!Array.isArray(x.invoices)||x.invoices.some(i=>i.hotel_id!==x.hotel||i.currency!=='KGS'))return;
  saveCsv('FLEX-QA-billing-'+x.hotel,['QA ONLY','Hotel ID','Invoice ID','Invoice number','Status','Issued at','Due at','Period start','Period end','Amount due','Net confirmed cash','Applied to lines','Outstanding','Unapplied credit','Currency','Provenance'],x.invoices.map(i=>['QA_ONLY',x.hotel,i.invoice_id,i.invoice_number,i.balance_status,i.issued_at,i.due_at,i.period_start,i.period_end,i.amount_due,i.net_confirmed_cash,i.net_applied_to_lines,i.outstanding,i.unapplied_cash_credit,'KGS','QA_ONLY_NOT_BANK_RECONCILED']));return;
 }
 if(b.hasAttribute('data-investor-period-export')){
  if(!b.isConnected||state.me?.role!=='INVESTOR'||state.view!=='earnings')return;
  const x=JSON.parse(b.dataset.investorPeriodExport),l=investorPeriodLabels(),keys=['opening','contribution','repaid','bonus','recorded_monthly_revenue','closing'];
  if(x.subject!==state.me?.subject_id||x.period!==state.period||x.serial!==state.serial||!Array.isArray(x.rows))return;
  saveCsv('FLEX-QA-investor-'+x.start+'_'+x.end,['QA ONLY','Period start','Period end','Plan ID',t('skuVersion'),'Plan principal',...keys.map(k=>l[k]),t('events'),'Currency','Provenance'],x.rows.map(p=>['QA_ONLY',x.start,x.end,p.id,p.revision,p.principal,...keys.map(k=>p[k]),p.events,'KGS','QA_ONLY_NOT_BANK_RECONCILED']));return;
 }
 if(b.hasAttribute('data-partner-statement-export')){
  if(!b.isConnected||state.me?.role!=='PARTNER'||state.view!=='partner')return;
  const report=JSON.parse(b.dataset.partnerStatementExport),l=partnerStatementLabels(),f=partnerFinanceLabels();
  if(report.subject!==state.me?.subject_id||report.period!==state.period||report.serial!==state.serial||!Array.isArray(report.rows))return;
  saveCsv('FLEX-QA-partner-'+report.start+'_'+report.end,['QA ONLY','Period start','Period end','Contract ID',t('hotel'),t('skuVersion'),l.opening,f.ACCRUAL,f.REVERSAL,f.TEST_PAYOUT,l.closing,l.payable,l.recoverable,t('events'),'Currency','Provenance'],report.rows.map(x=>['QA_ONLY',report.start,report.end,x.id,x.hotel,x.revision,x.opening,x.gross,x.reversed,x.paid,x.closing,x.payable,x.recoverable,x.events,'KGS','QA_ONLY_NOT_BANK_RECONCILED']));return;
 }
 if(b.hasAttribute('data-agent-statement-export')){
  if(!b.isConnected||state.me?.role!=='SALES_AGENT'||state.view!=='earnings')return;
  const report=JSON.parse(b.dataset.agentStatementExport),p=agentPortfolioLabels();
  if(report.subject!==state.me?.subject_id||report.period!==state.period||!Array.isArray(report.rows))return;
  saveCsv('FLEX-QA-agent-earnings-'+report.start+'_'+report.end,['QA ONLY',t('period'),'Hotel ID',t('hotel'),t('status'),t('periodStart'),t('gross'),t('refunds'),t('net'),t('events'),'Period start','Period end','Currency','Provenance'],report.rows.map(x=>['QA_ONLY',report.period,x.hotel_id,x.display_name,x.current?p.current:p.historical,x.assigned_at||'',x.gross??'',x.reversed??'',x.net??'',x.events,report.start,report.end,'KGS','QA_ONLY_NOT_BANK_RECONCILED']));return;
 }
 if(b.hasAttribute('data-invoice-registry-export')){exportInvoiceRegistry(b.closest('.invoice-registry'));return;}
 if(b.hasAttribute('data-journal-export')){
  const block=b.closest('.journal-result'),form=b.closest('#synthetic-journal-open');
  if(!form||!block?.dataset.journalExport||form.dataset.hotel!==state.hotelId)return;
  const data=JSON.parse(block.dataset.journalExport),jl=historicalJournalLabels(),l=journalLabels(),m=simulationLabels();
  if(data.hotel!==state.hotelId||data.agreement!==form.elements.agreement_id.value||form.dataset.saving==='true'){form.querySelector('[role=status]').textContent=form.dataset.saving==='true'?contractBalancesLabels().busy:contractBalancesLabels().scope;return;}
  saveCsv('FLEX-QA-journal-'+data.agreement,['Sequence',l.id,m.kind,m.amount,l.source,jl.date,jl.actor],data.events.map(e=>[e.sequence,e.event_id,journalOperationLabel(e.kind),e.amount,e.payment_id,e.created_at,e.created_by]));return;
 }
 if(b.hasAttribute('data-agreement-document')){downloadAgreementTerms(b);return;}
 if(b.hasAttribute('data-invoice-preview')){downloadInvoicePreview(b);return;}
 if(b.hasAttribute('data-notice-hotel')){state.hotelId=b.dataset.noticeHotel;state.hotelTab='subscription';state.view='hotel';render();return;}
 if(b.hasAttribute('data-renewal-plan')){prepareRenewalOffer(b);return;}
 if(b.hasAttribute('data-journal-full-refund')){
  const form=b.closest('form'),option=form.elements.payment_id.selectedOptions[0],amount=option?.dataset.refundable;
  if(!amount||Number(amount)<=0){form.querySelector('[role=status]').textContent=historicalJournalLabels().select;return;}
  form.elements.event_kind.value='REFUND';refreshJournalOperation(form);form.elements.event_amount.value=amount;form.elements.event_amount.focus();return;
 }
 if(b.hasAttribute('data-open-contract-journal')){selectContractJournal(b);return;}
 if(b.hasAttribute('data-journal-append')){appendSyntheticJournal(b);return;}
 if(b.dataset.view){const target=b.dataset.view;if(!['hotel','hotel-link','subscription-draft','subscription'].includes(target))state.hotelId=null;state.view=target;render();}
 if(b.dataset.hotel){state.hotelId=b.dataset.hotel;state.hotelTab=state.me.role==='HOTEL_OWNER'?'subscription':'overview';state.view=state.me.role==='SUPER_ADMIN'?'hotel':'subscription';state.linkChallenge=null;state.linkSuccess=false;render();}
 if(b.dataset.agreementOffer){
  state.agreementOffer={hotelId:state.hotelId,id:b.dataset.agreementOffer};
  state.hotelTab='history';
  render();
  return;
 }
 if(b.hasAttribute('data-open-agreements')){
  state.agreementOffer=null;
  state.hotelTab='history';
  render();
  return;
 }
 if(b.dataset.hotelTab==='history')state.agreementOffer=null;
 if(b.dataset.hotelTab && ['overview','subscription','finance','usage','relations','history'].includes(b.dataset.hotelTab)){state.hotelTab=b.dataset.hotelTab;render();}
 if(b.dataset.link){state.hotelId=b.dataset.link;state.view='hotel-link';state.linkChallenge=null;state.linkSuccess=false;render();}
 if(b.hasAttribute('data-link-restart')&&state.view==='hotel-link'&&state.me?.role==='SUPER_ADMIN'){state.linkChallenge=null;state.linkSuccess=false;render();return;}
 if(b.dataset.expenseReport){
  if(state.view!=='finance-center'||state.me?.role!=='SUPER_ADMIN'||!state.me?.subject_id)return;
  try{const r=JSON.parse(b.dataset.expenseReport);if(r.subject!==state.me.subject_id||r.period!==state.period||!Array.isArray(r.columns)||!Array.isArray(r.rows))throw Error(contractBalancesLabels().scope);saveCsv('marina_flex_QA_expenses_'+r.start+'_'+r.end,r.columns,r.rows);}catch(e){main.insertAdjacentHTML('afterbegin',info(e.message,'error'));}return;
 }
 if(b.dataset.participantTab){if(state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&['all','agents','investors','partners'].includes(b.dataset.participantTab)){state.participantTab=b.dataset.participantTab;render();}return;}
 if(b.dataset.expenseOffset!==undefined){if(state.view==='finance-center'&&state.me?.role==='SUPER_ADMIN'){state.expenseOffset=Number(b.dataset.expenseOffset);render();}return;}
 if(b.dataset.period){state.period=b.dataset.period;state.expenseOffset=0;render();}
 if(b.dataset.skuPrice){state.priceSku=b.dataset.skuPrice;state.view='catalog-price';render();}
 if(b.dataset.skuVersions){state.priceSku=b.dataset.skuVersions;state.view='catalog-versions';render();}
 if(b.dataset.publishTemplate){
  b.disabled=true;
  saveQaCatalogAction('tariff-templates',{package_id:b.dataset.publishTemplate})
   .then(()=>{b.textContent=t('templateSaved')})
   .catch(err=>{b.disabled=false;main.insertAdjacentHTML('afterbegin',info(t('error')+': '+err.message,'error'))});
 }
 if(b.dataset.packageSave){const form=document.getElementById('subscription-draft-form');if(form)submitAdminForm(form,'package');}
 if(b.dataset.retryCabinet){
   if(b.disabled||state.me||!state.identitySession?.user)return;
   b.disabled=true;
   start().catch(()=>{state.platformAccessStatus=503;render();}).finally(()=>{if(b.isConnected)b.disabled=false;});
   return;
 }
 if(b.dataset.retry)render();
 if(b.dataset.refresh)render();
 if(b.dataset.export){b.disabled=true;exportVisible().catch(err=>{main.insertAdjacentHTML('afterbegin',info(t('error')+': '+err.message,'error'))}).finally(()=>{b.disabled=false})}
 if(b.dataset.recoveryOpen){state.identityStep='forgot';state.recoveryMessage='';render();return;}
 if(b.dataset.recoveryBack){recoveryToken=null;state.identityStep='email';state.recoveryMessage='';render();return;}
 if(b.dataset.login)location.assign('/api/auth/login');
 if(b.dataset.identityLogout){
   identityRequest('sign-out',{}).then(()=>{
     location.assign('/api/auth/logout');
   }).catch(()=>{state.identityError=identityText('failed');render()});
 }
});
main.addEventListener('input',e=>{if(e.target.hasAttribute('data-invoice-registry-search')){filterInvoiceRegistry(e.target.closest('.invoice-registry'));return;}if(e.target.id==='hotel-search'){state.search=e.target.value;filterHotelRows();}});
main.addEventListener('change',e=>{
 const commercial=e.target.closest('#hotel-commercial-offer');
 if(commercial&&e.target.name==='package_kind'){refreshCommercialExtras(commercial);return;}
 const investorForm=e.target.closest('#investor-plan-form');
 if(investorForm&&e.target.name==='investor_id'){refreshInvestorPlanHotels(investorForm);return;}
 const lifecycle=e.target.closest('.qa-lifecycle-form');
 if(lifecycle&&e.target.name==='action'){const grace=e.target.value==='GRACE',field=lifecycle.querySelector('[data-grace-field]'),input=lifecycle.elements.grace_end_exclusive;field.hidden=!grace;input.disabled=!grace;input.required=grace;if(!grace)input.value='';return;}
 if(e.target.hasAttribute('data-billing-hotel')){if(state.me?.role==='BILLING'&&state.view==='billing-hold'&&state.me.hotels?.includes(e.target.value)){state.billingHotel=e.target.value;render();}return;}
 if(e.target.hasAttribute('data-invoice-registry-hotel')){state.invoiceRegistryHotel=e.target.value;render();return;}
 if(e.target.hasAttribute('data-invoice-registry-status')){filterInvoiceRegistry(e.target.closest('.invoice-registry'));return;}
 const journal=e.target.closest('#synthetic-journal-open');
 if(journal&&e.target.name==='agreement_id'){openSyntheticJournal(journal);return;}
 if(journal&&['event_kind','payment_id'].includes(e.target.name)){refreshJournalOperation(journal);return;}
 if(e.target.id==='hotel-status'){state.hotelStatus=e.target.value;render()}
 const draft=e.target.closest('#subscription-draft-form');
 if(draft){
  const selector=draft.elements.source_template_id;
  if(e.target===selector && selector.value){
   const option=selector.selectedOptions[0];
   const selected=new Set(JSON.parse(option.dataset.skus));
   draft.elements.package_kind.value=option.dataset.kind;
   applyPackageProposal(draft);
   draft.elements.custom_monthly_price.value='';
   for(const box of draft.querySelectorAll('input[name=skus]'))box.checked=selected.has(box.value);
  } else if(e.target.name==='package_kind'||e.target.name==='skus'){
   selector.value='';
   if(e.target.name==='package_kind')applyPackageProposal(draft);
  }
  refreshDraftEstimate(draft);
 }
});
async function submitCommercialPrice(form){
 const d=new FormData(form),[price_kind,code]=String(d.get('item')).split(':');
 const button=form.querySelector('button[type=submit]'),status=form.querySelector('[role=status]');
 button.disabled=true;
 try{await saveQaCatalogAction('commercial-policy',{expected_version:Number(d.get('expected_version')),price_kind,code,monthly_price:String(d.get('monthly_price'))});await render();}
 catch(err){status.textContent=err.message;button.disabled=false;}
}
main.addEventListener('submit',e=>{
 if(e.target.classList.contains('platform-expense-form')){e.preventDefault();savePlatformExpense(e.target);return;}
 if(e.target.classList.contains('investor-finance-form')){e.preventDefault();saveInvestorFinance(e.target);return;}
 if(e.target.classList.contains('partner-finance-form')){e.preventDefault();savePartnerFinance(e.target);return;}
 if(e.target.classList.contains('partner-contract-form')){e.preventDefault();savePartnerContract(e.target);return;}
 if(e.target.classList.contains('qa-lifecycle-form')){e.preventDefault();saveLifecycle(e.target);return;}
 if(e.target.id==='partner-proposal-form'){e.preventDefault();savePartnerProposal(e.target);return;}
 if(e.target.classList.contains('investment-projection-form')){e.preventDefault();runInvestmentProjection(e.target);return;}
 if(e.target.id==='investor-plan-form'){e.preventDefault();saveInvestorPlan(e.target);return;}
 if(e.target.id==='agent-forecast-form'){e.preventDefault();calculateAgentForecast(e.target);return;}
 if(e.target.classList.contains('agent-employment-form')){e.preventDefault();saveAgentEmployment(e.target);return;}
 if(e.target.id==='agent-assignment-form'){e.preventDefault();saveAgentAssignment(e.target);return;}
 if(e.target.id==='customer-profile-form'){e.preventDefault();submitCustomerOperation(e.target,'customer-profile');return;}
 if(e.target.id==='agreement-draft-form'){e.preventDefault();submitCustomerOperation(e.target,'agreement-drafts');return;}
 if(e.target.id==='synthetic-journal-open'){e.preventDefault();openSyntheticJournal(e.target);return;}
 if(e.target.id==='finance-simulation-form'){e.preventDefault();submitFinanceSimulation(e.target);return;}
 if(e.target.classList.contains('documented-acceptance-form')){e.preventDefault();submitCustomerOperation(e.target,'documented-acceptances');return;}
 if(e.target.classList.contains('synthetic-activation-form')){e.preventDefault();submitCustomerOperation(e.target,'synthetic-activations');return;}
 if(e.target.classList.contains('customer-acceptance-form')){e.preventDefault();submitCustomerOperation(e.target,'customer-agreement-acceptances');return;}
 if(e.target.classList.contains('agreement-approval-form')){e.preventDefault();submitCustomerOperation(e.target,'agreement-internal-approvals');return;}
 if(e.target.classList.contains('invoice-preview-form')){e.preventDefault();submitCustomerOperation(e.target,'invoice-previews');return;}
 if(e.target.id==='hotel-installation-trial'){e.preventDefault();saveInstallationTrial(e.target);return;}
 if(e.target.id==='hotel-commercial-offer'){e.preventDefault();saveCommercialHotelOffer(e.target);return;}
 if(e.target.id==='commercial-price-form'){e.preventDefault();submitCommercialPrice(e.target);return;}
 if(['profile-email','profile-password'].includes(e.target.id)){e.preventDefault();saveAccountSettings(e.target);return;}
 if(e.target.id==='flex-profile-form'){e.preventDefault();saveProfile(e.target);return;}
 if(e.target.id==='flex-recovery-form'){e.preventDefault();submitRecovery(e.target);return;}
 if(e.target.id==='flex-identity-signin'||e.target.id==='flex-identity-totp'){e.preventDefault();submitIdentityForm(e.target)}
 if(e.target.id==='hotel-name-form'){e.preventDefault();submitHotelName(e.target);return;}
 if(e.target.id==='hotel-registration'){e.preventDefault();submitRegistration(e.target)}
 if(e.target.id==='link-challenge-form'){e.preventDefault();handleLinkForm(e.target,'challenge')}
 if(e.target.id==='link-confirm-form'){e.preventDefault();handleLinkForm(e.target,'confirm')}
 if(e.target.id==='catalog-sku-form'){e.preventDefault();submitAdminForm(e.target,'sku')}
 if(e.target.id==='catalog-price-form'){e.preventDefault();submitAdminForm(e.target,'price')}
 if(e.target.id==='subscription-draft-form'){e.preventDefault();submitAdminForm(e.target,'draft')}
});

document.getElementById('lang').addEventListener('change',e=>{state.lang=savedUiChoice(e.target.value,['ru','kg','en'],'ru');localStorage.setItem('flex_lang',state.lang);document.documentElement.lang=state.lang==='kg'?'ky':state.lang;render()});
document.getElementById('theme').addEventListener('click',()=>{state.theme=state.theme==='dark'?'light':'dark';localStorage.setItem('flex_theme',state.theme);document.body.classList.toggle('light',state.theme==='light');document.getElementById('theme').setAttribute('aria-pressed',String(state.theme==='light'))});
document.getElementById('session-button').addEventListener('click',()=>{
 if(state.status?.identity_ready&&!state.me){
   if(state.identitySession?.user && !state.status?.password_login){
     document.querySelector('[data-identity-logout]')?.click();
     return;
   }
   render();
   document.querySelector('#flex-identity-signin [name=email], #flex-identity-totp [name=code]')?.focus();
   return;
 }
 if(state.me && state.identitySession?.user){
   identityRequest('sign-out',{}).finally(()=>location.assign('/api/auth/logout'));
   return;
 }
 location.assign(state.me?'/api/auth/logout':'/api/auth/login');
});
start();
