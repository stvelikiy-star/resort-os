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
 const l=({ru:{missing:'Коммерческая сессия отсутствует или истекла. Повторите проверку доступа; если сессия истекла, потребуется вход.',denied:'Сервер не подтвердил права на кабинет. Смена пароля не требуется.',unavailable:'Сервис кабинета временно недоступен. Повторите проверку доступа без смены пароля.',pending:'Вход в учётную запись подтверждён, доступ к кабинету ещё не получен.',retry:'Повторить проверку доступа'},kg:{missing:'Коммерциялык сессия жок же мөөнөтү бүткөн. Кирүү укугун кайра текшериңиз; сессиянын мөөнөтү бүтсө, кайра кириңиз.',denied:'Сервер кабинетке кирүү укугун ырастаган жок. Сырсөздү өзгөртүү талап кылынбайт.',unavailable:'Кабинет кызматы убактылуу жеткиликсиз. Сырсөздү өзгөртпөй кайра текшериңиз.',pending:'Каттоо эсебине кирүү ырасталды, кабинетке кирүү укугу али алынган жок.',retry:'Кирүү укугун кайра текшерүү'},en:{missing:'The commercial session is missing or expired. Retry access; sign in again if the session has expired.',denied:'The server did not authorize dashboard access. A password change is not required.',unavailable:'The dashboard service is temporarily unavailable. Retry access without changing your password.',pending:'Identity sign-in is confirmed; dashboard access has not yet been granted.',retry:'Retry dashboard access'}})[state.lang];
 return {message:status===401?l.missing:status===403?l.denied:status!==null?l.unavailable:l.pending,retry:l.retry};
}
function identityPanel(){
 if(state.identityStep==='forgot'||state.identityStep==='reset')return recoveryPanel();
 const text=identityText;
 const note=state.status?.password_login?'':'<p class="muted">'+safe(text('onlyIdentity'))+'</p>';
 // A verified identity cookie is not a platform session. Never show another
 // password form over an existing identity session: offer a safe sign-out.
 if(state.identitySession?.user){
   const access=cabinetAccessNotice(state.platformAccessStatus);
   return '<section class="panel gold identity-card"><h2>'+safe(text('heading'))+'</h2>'+
   '<p role="status">'+safe(access.message)+'</p>'+note+
   '<button type="button" class="primary" data-retry-cabinet="1">'+safe(access.retry)+'</button>'+
   '<button type="button" class="outline" data-identity-logout="yes">'+safe(text('signOut'))+'</button></section>';
 }
 if(state.identityStep==='totp')return '<section class="panel gold identity-card"><h2>'+safe(text('mfa'))+'</h2>'+
   '<p class="muted">'+safe(text('totpHint'))+'</p><form id="flex-identity-totp">'+
   '<label>'+safe(text('mfa'))+'<input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="one-time-code" required></label>'+
   '<button class="primary" type="submit">'+safe(text('verify'))+'</button></form>'+
   (state.identityError?'<p role="alert">'+safe(state.identityError)+'</p>':'')+note+'</section>';
 return '<section class="panel gold identity-card"><h2>'+safe(text('heading'))+'</h2><form id="flex-identity-signin">'+
   '<label>'+safe(text('email'))+'<input name="email" type="email" autocomplete="username" required maxlength="254"></label>'+
   '<label>'+safe(text('password'))+'<input name="password" type="password" autocomplete="current-password" required minlength="12"></label>'+
   '<button class="primary" type="submit">'+safe(text('signIn'))+'</button></form><button class="subtle" type="button" data-recovery-open="1">'+safe(recoveryText('forgot'))+'</button>'+(state.recoveryMessage?'<p role="status">'+safe(recoveryText(state.recoveryMessage))+'</p>':'')+
   (state.identityError?'<p role="alert">'+safe(state.identityError)+'</p>':'')+note+'</section>';
}

function savedUiChoice(value,allowed,fallback){
 return allowed.includes(value)?value:fallback;
}
const state={lang:savedUiChoice(localStorage.getItem('flex_lang'),['ru','kg','en'],'ru'),theme:savedUiChoice(localStorage.getItem('flex_theme'),['dark','light'],'dark'),view:'overview',period:'month',me:null,status:null,hotelId:null,search:'',serial:0,hotelStatus:'',lastCreated:null,linkChallenge:null,linkSuccess:false,catalogItems:[],priceSku:null,identityStep:recoveryToken?'reset':'email',recoveryMessage:'',identityError:'',identitySession:null,platformAccessStatus:null,hotelTab:'overview',participantTab:'all',draftPriceRows:[]};
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>(translations[state.lang]||translations.ru)[k]||translations.ru[k]||k;
const fmt=v=>v===null||v===undefined?'—':new Intl.NumberFormat(state.lang==='kg'?'ky-KG':state.lang==='en'?'en-US':'ru-RU',{maximumFractionDigits:2}).format(Number(v));
const date=v=>v?new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(v))?String(v)+'T12:00:00Z':v).toLocaleDateString(state.lang==='en'?'en-US':'ru-RU',{timeZone:/^\d{4}-\d{2}-\d{2}$/.test(String(v))?'UTC':'Asia/Bishkek'}):'—';
const heading=(title,subtitle='')=>'<div class="page-header"><div><div class="eyebrow">MARINA SMART FLEX</div><h1>'+safe(title)+'</h1><div class="muted">'+safe(subtitle)+'</div></div><span class="role-mark">'+safe(state.me?.role||'QA')+'</span></div>';
const metric=(label,value,klass='')=>'<div class="panel metric"><small>'+safe(label)+'</small><strong class="'+klass+'">'+safe(value)+'</strong></div>';
const info=(message,type='info')=>'<div class="notice '+type+'">'+safe(message)+'</div>';
const empty=(message)=>'<div class="empty"><strong>'+safe(t('emptyTitle'))+'</strong>'+safe(message)+'</div>';
const kv=(title,value)=>'<div class="metric"><small>'+safe(title)+'</small><strong>'+safe(value??'—')+'</strong></div>';
const table=(columns,rows)=>'<div class="table-wrap"><table class="table"><thead><tr>'+columns.map(c=>'<th>'+safe(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
const money=(v,currency='KGS')=>v===null||v===undefined?'—':fmt(v)+' '+safe(currency);
async function api(path){const r=await fetch('/api/data'+path,{credentials:'same-origin',cache:'no-store'});let data={};try{data=await r.json()}catch{}if(!r.ok){const e=new Error(data.error||('HTTP '+r.status));e.status=r.status;throw e}return data}
function csvCell(v){
 const raw=String(v??'');
 const protectedText=/^[\s]*[=+@-]/.test(raw)?"'"+raw:raw;
 return '"'+protectedText.replace(/"/g,'""')+'"';
}
function saveCsv(filename,columns,rows){
 const csv='\uFEFF'+[columns,...rows].map(row=>row.map(csvCell).join(';')).join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=filename.replace(/[^a-zA-Z0-9_.-]/g,'_')+'.csv';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
// Keep the established 100-row API response; never silently truncate the registry.
async function loadHotelRegistry(){
 const records=[],seen=new Set(),limit=100;
 for(let offset=0;offset<=1000000;offset+=limit){
  const page=await api('/v1/hotels'+(offset?'?offset='+offset:''));
  if(!Array.isArray(page)||page.length>limit)throw Error(t('error')+': '+t('hotels'));
  for(const hotel of page){
   if(!hotel?.id||seen.has(hotel.id))throw Error(t('error')+': '+t('hotels'));
   seen.add(hotel.id);records.push(hotel);
  }
  if(page.length<limit)return records;
 }
 throw Error(t('error')+': '+t('hotels'));
}
async function exportVisible(){
 const role=state.me?.role,view=state.view,hotel=state.hotelId,period=state.period,subject=state.me?.subject_id,serial=state.serial,search=state.search,status=state.hotelStatus;
 const current=()=>state.me?.role===role&&state.me?.subject_id===subject&&state.view===view&&state.hotelId===hotel&&state.period===period&&state.serial===serial&&state.search===search&&state.hotelStatus===status;
 let headers=[],rows=[],name='marina_flex_QA_'+view;
 if(role==='SUPER_ADMIN'&&(view==='hotels'||view==='overview')){
   const records=await loadHotelRegistry();
   headers=['ID','Hotel','Status','Currency'];
   rows=(view==='hotels'?hotelRegistryFilter(records,status,search):records).map(h=>[h.id,h.name,h.status,h.currency]);
 }else if(['SUPER_ADMIN','HOTEL_OWNER'].includes(role)&&view==='catalog'){
   const records=await api('/v1/catalog');
   headers=['SKU','Name','Capability','Version','Monthly KGS'];
   rows=records.map(x=>[x.sku,x.name,x.capability,x.price_version,x.monthly_list_price]);
 }else if(['SUPER_ADMIN','HOTEL_OWNER'].includes(role)&&(view==='hotel'||view==='subscription')){
   const id=state.hotelId||state.me.hotels?.[0];if(!id)throw Error(t('noSelected'));
   const records=await api('/v1/hotels/'+id+'/invoices');
   headers=['Invoice ID','Number','Status','Total','Currency','Due'];
   rows=records.map(x=>[x.id,x.number,x.status,x.total,x.currency,x.due_at]);
 }else if(role==='SUPER_ADMIN'&&view==='obligations'){
   const records=await api('/v1/platform/partner-earnings-summary?period='+state.period);
   headers=['QA ONLY','Role','Gross','Reversals','Net','Events'];
   rows=(records.groups||[]).map(x=>['NOT BANK RECONCILED',x.role,x.accrued_gross_kg,x.reversed_kg,x.net_accrued_kg,x.events]);
 }else if(['INVESTOR','SALES_AGENT'].includes(role)&&view==='earnings'){
   const r=await api('/v1/partner/me/earnings?period='+state.period);
   headers=['QA ONLY','Period','Gross','Reversals','Net','Actual paid','Events'];
   rows=[['NOT BANK RECONCILED',r.period,r.accrued_gross_kg,r.reversed_kg,r.net_accrued_kg,r.actual_paid_kg??'',r.events]];
 }else return;
 if(current())saveCsv(name,headers,rows);
}
function hotelRegistryFilter(records,status,search){
 const query=String(search||'').trim().toLocaleLowerCase();
 return records.filter(h=>(!status||h.status===status)&&String(h.name||'').toLocaleLowerCase().includes(query));
}
function toolbar(canExport=true){
 return '<div class="toolbar"><button type="button" class="outline" data-refresh="1">↻ '+safe(t('refresh'))+'</button>'+
 (canExport?'<button type="button" class="outline" data-export="1">⇩ '+safe(t('export'))+'</button>':'')+'</div>';
}
function registrationForm(){
 if(state.me?.role!=='SUPER_ADMIN')return heading(t('accessDenied'));
 if(!state.status?.qa_onboarding_enabled)return heading(t('createHotel'))+info(t('notEnabled'))+'<button class="outline" data-view="hotels">'+safe(t('back'))+'</button>';
 return heading(t('createHotel'),t('qaScope'))+info(t('onlyQa'))+
 '<section class="panel gold"><form id="hotel-registration">'+
 '<label for="registration-name">'+safe(t('name'))+'</label><br><input autocomplete="off" id="registration-name" name="display_name" maxlength="180" minlength="2" required placeholder="QA HOTEL 01"><br><br>'+
 '<div class="formbar"><button class="primary" type="submit">'+safe(t('registerHotel'))+'</button><button class="outline" type="button" data-view="hotels">'+safe(t('cancel'))+'</button></div>'+
 '<div id="registration-result" role="status" aria-live="polite"></div></form></section>';
}
const registrationErrors={
 ru:{network:'Связь с сервером прервана. Повторите сохранение с тем же названием; повторный запрос не создаст дубль.',session:'Сессия истекла. Войдите снова.',conflict:'Запрос конфликтует с сохранённой регистрацией. Проверьте реестр гостиниц.',denied:'Сервер отклонил права доступа.',server:'Сервис регистрации временно недоступен. Повторите сохранение с тем же названием.',invalid:'Проверьте название гостиницы.'},
 kg:{network:'Сервер менен байланыш үзүлдү. Ошол эле аталыш менен кайра сактаңыз; дубликат түзүлбөйт.',session:'Сессиянын мөөнөтү бүттү. Кайра кириңиз.',conflict:'Каттоо сурамы сакталган жазууга каршы келет. Тизмени текшериңиз.',denied:'Сервер уруксат берген жок.',server:'Каттоо кызматы убактылуу жеткиликсиз. Ошол эле аталыш менен кайталаңыз.',invalid:'Мейманкананын аталышын текшериңиз.'},
 en:{network:'Connection interrupted. Retry with the same hotel name; the same request will not create a duplicate.',session:'Session expired. Sign in again.',conflict:'Registration conflicts with an existing request. Check the hotel registry.',denied:'Server denied access.',server:'Registration service temporarily unavailable. Retry with the same name.',invalid:'Check the hotel name.'}
};
function registrationError(status){
 return status===401?'session':status===403?'denied':status===409?'conflict':status===422?'invalid':'server';
}
async function submitRegistration(form){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_onboarding_enabled)return;
 const name=form.querySelector('[name="display_name"]').value.trim();
 if(name.length<2||name.length>180)return;
 const button=form.querySelector('[type="submit"]');
 if(button.disabled)return;
 button.disabled=true;button.textContent=t('saving');
 const output=form.querySelector('#registration-result');
 output.replaceChildren();
 const message=key=>info((registrationErrors[state.lang]||registrationErrors.ru)[key],'error');
 try{
   const tokenReply=await fetch('/api/session',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(20000)});
   if(!tokenReply.ok){output.innerHTML=message(registrationError(tokenReply.status));return;}
   const session=await tokenReply.json();
   if(!session.csrf){output.innerHTML=message('session');return;}
   const storageKey='flex.pendingHotel.'+name;
   let requestKey=sessionStorage.getItem(storageKey);
   if(!requestKey){
     requestKey=crypto.randomUUID();
     sessionStorage.setItem(storageKey,requestKey);
   }
   const r=await fetch('/api/actions/hotels',{method:'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000),
     headers:{'Content-Type':'application/json','X-Flex-CSRF':session.csrf,'Idempotency-Key':requestKey},
     body:JSON.stringify({display_name:name,currency:'KGS'})});
   if(!r.ok){output.innerHTML=message(registrationError(r.status));return;}
   const data=await r.json();
   if(!data.hotel_id||data.status!=='PENDING'||data.billable!==false){output.innerHTML=message('server');return;}
   state.lastCreated=data.hotel_id;
   state.hotelStatus='';state.search='';
   sessionStorage.removeItem(storageKey);
   output.innerHTML=info(t('created')+': '+name,'info')+'<button class="primary" type="button" data-hotel="'+safe(data.hotel_id)+'">'+safe(t('open'))+' →</button>';
   form.reset();
 }catch{output.innerHTML=message('network');}
 finally{button.disabled=false;button.textContent=t('registerHotel')}
}

async function postQaLink(path,payload) {
 const sessionResponse=await fetch('/api/session',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(15000)});
 if(!sessionResponse.ok)throw Error('Session expired; please sign in again.');
 const session=await sessionResponse.json();
 if(!session.csrf)throw Error('Missing CSRF session');
 const res=await fetch('/api/actions/'+path,{method:'POST',cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(20000),
   headers:{'Content-Type':'application/json','X-Flex-CSRF':session.csrf},
   body:JSON.stringify(payload)});
 const data=await res.json();
 if(!res.ok)throw Error(data.code||data.error||('HTTP '+res.status));
 return data;
}
function linkFlowLabels(){
 return ({ru:{expired:'Срок запроса истёк. Создайте новый запрос.',restart:'Создать новый запрос',scope:'Ответ не соответствует выбранной гостинице.'},kg:{expired:'Сурамдын мөөнөтү бүттү. Жаңы сурам түзүңүз.',restart:'Жаңы сурам түзүү',scope:'Жооп тандалган мейманканага туура келбейт.'},en:{expired:'The request has expired. Create a new request.',restart:'Create a new request',scope:'The response does not match the selected hotel.'}})[state.lang];
}
function linkChallengeMatches(challenge,hotel,deployment,property){
 const parts=String(challenge?.signed_message||'').split('\n');
 return challenge?.status==='AWAITING_TRUSTED_PMS_SIGNATURE'&&
  typeof challenge.challenge_id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(challenge.challenge_id)&&
  parts.length===7&&parts[0]==='MARINA-FLEX-PMS-LINK-V1'&&parts[1]===challenge.challenge_id&&parts[2]===hotel&&
  (deployment===undefined||parts[3]===deployment)&&(property===undefined||parts[4]===property);
}
function linkChallengeExpired(challenge,now=Date.now()){
 const expires=Date.parse(challenge?.expires_at);
 return !Number.isFinite(expires)||expires<=now;
}
function linkWizard(){
 if(state.me?.role!=='SUPER_ADMIN')return heading(t('accessDenied'))+info(t('accessDenied'),'error');
 const id=state.hotelId;
 if(!/^[0-9a-fA-F-]{36}$/.test(id||''))return heading(t('noSelected'))+empty(t('noSelected'));
 if(!state.status?.qa_linking_enabled)return heading(t('linkTitle'))+info(t('linkDisabled'))+
   '<button class="outline" type="button" data-view="hotel">'+safe(t('openBack'))+'</button>';
 let html=heading(t('linkTitle'),id)+
   '<button class="subtle" type="button" data-view="hotel">← '+safe(t('openBack'))+'</button>'+info(t('linkHelp'),'info');
 if(state.linkSuccess?.subject===state.me?.subject_id&&state.linkSuccess?.hotel===id)return html+info(t('linked'),'info');
 if(!state.linkChallenge) {
   html+='<section class="panel gold"><form id="link-challenge-form">'+
    '<label for="deployment-id">'+safe(t('deployment'))+'</label><input id="deployment-id" name="deployment_id" required maxlength="100" pattern="[A-Za-z0-9][A-Za-z0-9_.-]{3,99}">'+
    '<label for="property-id">'+safe(t('property'))+'</label><input id="property-id" name="property_external_id" required maxlength="180">'+
    '<button class="primary" type="submit">'+safe(t('createChallenge'))+'</button>'+
    '<div id="link-result" role="status" aria-live="polite"></div></form></section>';
 } else {
   const x=state.linkChallenge,l=linkFlowLabels();
   const restart='<button class="outline" type="button" data-link-restart>'+safe(l.restart)+'</button>';
   if(x.scope?.subject!==state.me?.subject_id||!linkChallengeMatches(x,id,x.scope?.deployment,x.scope?.property))return html+info(l.scope,'error')+restart;
   if(linkChallengeExpired(x))return html+info(l.expired,'info')+restart;
   html+='<section class="panel"><h2>'+safe(t('challenge'))+'</h2>'+
    '<div class="muted">'+safe(t('expiresAt'))+': '+safe(x.expires_at?new Date(x.expires_at).toLocaleString(state.lang==='en'?'en-US':'ru-RU',{timeZone:'Asia/Bishkek',hour12:false}):'—')+'</div>'+
    '<pre class="signed-message" id="message-to-sign">'+safe(x.signed_message)+'</pre>'+
    '<div class="notice info">'+safe(t('challengeResult'))+'</div>'+
    '<form id="link-confirm-form">'+
    '<label for="trusted-signature">'+safe(t('signature'))+'</label>'+
    '<textarea id="trusted-signature" required name="signature_b64" minlength="64" maxlength="256" rows="3" autocomplete="off"></textarea>'+
    '<button class="primary" type="submit">'+safe(t('confirmLink'))+'</button>'+
    '<div id="link-result" role="status" aria-live="polite"></div></form>'+restart+'</section>';
 }
 return html;
}
async function handleLinkForm(form,kind){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_linking_enabled)return;
 const button=form.querySelector('[type=submit]');if(!button||button.disabled)return;
 const id=state.hotelId,subject=state.me?.subject_id;if(!subject)return;
 button.disabled=true;
 const output=document.getElementById('link-result');
 const current=()=>form.isConnected&&state.view==='hotel-link'&&state.hotelId===id&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&state.status?.qa_linking_enabled===true;
 try{
  let data;
  if(kind==='challenge') {
   const deployment=form.querySelector('[name=deployment_id]').value.trim();
   const property=form.querySelector('[name=property_external_id]').value.trim();
   if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{3,99}$/.test(deployment)||!property||property.length>180)throw Error('Invalid deployment or property');
   data=await postQaLink('hotels/'+id+'/challenge',{deployment_id:deployment,property_external_id:property});
   if(!current())return;
   if(!linkChallengeMatches(data,id,deployment,property))throw Error(linkFlowLabels().scope);
   if(linkChallengeExpired(data))throw Error(linkFlowLabels().expired);
   state.linkChallenge={...data,scope:{subject,deployment,property}};
  }else{
   const challenge=state.linkChallenge,scope=challenge?.scope;
   if(scope?.subject!==subject||!linkChallengeMatches(challenge,id,scope.deployment,scope.property))throw Error(linkFlowLabels().scope);
   if(linkChallengeExpired(challenge)){await render();return;}
   const sig=form.querySelector('[name=signature_b64]').value.trim();
   if(!/^[A-Za-z0-9_\-+/=]{64,256}$/.test(sig))throw Error(t('badSignature'));
   data=await postQaLink('challenges/'+challenge.challenge_id+'/confirm',{signature_b64:sig});
   if(!current()||state.linkChallenge!==challenge)return;
   if(data.hotel_id!==id||data.deployment_id!==scope.deployment||data.property_external_id!==scope.property||data.link_status!=='VERIFIED'||data.subscription_activated!==false)throw Error(linkFlowLabels().scope);
   state.linkSuccess={subject,hotel:id};
   state.linkChallenge=null;
  }
  await render();
 }catch(e){if(current()&&output)output.textContent=t('linkError')+': '+e.message}
 finally{button.disabled=false}
}

async function saveQaCatalogAction(path, body) {
 const tokenReply=await fetch('/api/session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!tokenReply.ok)throw Error('QA session expired');
 const session=await tokenReply.json();
 if(!session.csrf)throw Error('CSRF verification unavailable');
 const r=await fetch('/api/actions/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000),
    headers:{'Content-Type':'application/json','X-Flex-CSRF':session.csrf},body:JSON.stringify(body)});
 const data=await r.json();
 if(!r.ok){const e=new Error(data.detail||data.error||'Request rejected');e.status=r.status;throw e;}
 return data;
}
function adminCatalogButtons(){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_catalog_admin_enabled)return '';
 return '<div class="toolbar"><button type="button" class="primary" data-view="catalog-new">+ '+safe(t('createSku'))+'</button></div>';
}
function skuForm(){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_catalog_admin_enabled)
   return heading(t('createSku'))+info(t('operationBlocked'));
 return heading(t('createSku'),t('notPublished'))+
 '<section class="panel gold"><form id="catalog-sku-form" class="admin-form">'+
 '<label>'+safe(t('sku'))+'<input name="sku" required maxlength="80" placeholder="EXTRA_FEATURE"></label>'+
 '<label>'+safe(t('skuTitle'))+'<input name="title" required maxlength="160" placeholder="Extended analytics"></label>'+
 '<label>'+safe(t('capability'))+'<input name="capability_key" required maxlength="120" placeholder="analytics.extra"></label>'+
 '<div class="formbar"><button class="primary" type="submit">'+safe(t('savePlanned'))+'</button><button class="outline" data-view="catalog" type="button">'+safe(t('cancel'))+'</button></div>'+
 '<div id="admin-action-status" role="status" aria-live="polite"></div></form></section>';
}
function futurePriceForm(){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_catalog_admin_enabled)
   return heading(t('newPrice'))+info(t('operationBlocked'));
 const sku=state.priceSku;
 if(!sku||!/^[A-Z][A-Z0-9_]{1,79}$/.test(sku))return heading(t('newPrice'))+empty(t('noSelected'));
 const future=new Date(Date.now()+3*86400000);
 const localDatetime=new Date(future.getTime()+6*3600000).toISOString().slice(0,16);
 return heading(t('newPrice'),sku)+info(t('onlyFuture'),'info')+
 '<section class="panel gold"><form id="catalog-price-form" class="admin-form">'+
 '<label>'+safe(t('yearPrice'))+'<input required name="monthly_price" inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,11})(?:[.][0-9]{1,2})?" placeholder="10000.00"></label>'+
 '<label>'+safe(t('startPrice'))+' (UTC+06:00)<input name="valid_from" required type="datetime-local" value="'+safe(localDatetime)+'"></label>'+
 '<div class="formbar"><button class="primary" type="submit">'+safe(t('savePrice'))+'</button><button type="button" class="outline" data-view="catalog">'+safe(t('cancel'))+'</button></div>'+
 '<div id="admin-action-status" role="status" aria-live="polite"></div></form></section>';
}
async function versionsPage(){
 if(state.me?.role!=='SUPER_ADMIN'||!(state.status?.qa_catalog_read_only_enabled||state.status?.qa_catalog_admin_enabled))
   return heading(t('priceHistory'))+info(t('operationBlocked'));
 const sku=state.priceSku;
 if(!sku||!/^[A-Z][A-Z0-9_]{1,79}$/.test(sku))return heading(t('priceHistory'))+empty(t('noSelected'));
 const r=await api('/v1/platform/catalog/skus/'+sku+'/versions');
 return heading(t('priceHistory'),sku)+toolbar(false)+'<button type="button" data-view="catalog" class="subtle">← '+safe(t('openBack'))+'</button>'+
 '<div class="panel">'+(r.versions?.length?table([t('skuVersion'),t('yearPrice'),t('startPrice'),t('expires')],
 r.versions.map(v=>'<tr><td>'+safe(v.version)+'</td><td>'+money(v.monthly_price,v.currency)+'</td><td>'+safe(v.valid_from)+'</td><td>'+safe(v.valid_to||'—')+'</td></tr>')):empty(t('noData')))+'</div>';
}
function dateValue(offsetDays){
 const now=new Date(Date.now()+offsetDays*86400000);
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{
   timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit'
 }).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
// Matches date-only limits of the isolated FLEX API. Server checks remain mandatory.
function validDraftPeriod(start,end,today=dateValue(0)){
 const parse=v=>{
   if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return NaN;
   const d=Date.parse(v+'T00:00:00Z');
   return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===v?d:NaN;
 };
 const a=parse(start),b=parse(end),now=parse(today),day=86400000;
 return Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(now)&&
   a>=now-day&&a<=now+366*day&&b>=a&&b-a<=366*day;
}
// Browser price estimate only; the server snapshots the approved amount.
// Choose the version effective at midnight in Asia/Bishkek, matching the API.
function draftEstimate(rows,selected,start){
 if(!selected.length||!/^\d{4}-\d{2}-\d{2}$/.test(start||''))return null;
 const effective=Date.parse(start+'T00:00:00+06:00');
 if(!Number.isFinite(effective))return null;
 let cents=0n;
 for(const sku of selected){
  const item=rows.find(row=>row.sku===sku && row.status==='AVAILABLE' && !row.is_core);
  const versions=Array.isArray(item?.price_options)?item.price_options:(item?.latest_price?[item.latest_price]:[]);
  const price=versions.filter(v=>{
   const from=Date.parse(v.valid_from),to=v.valid_to?Date.parse(v.valid_to):Infinity;
   return Number.isFinite(from)&&effective>=from&&effective<to;
  }).sort((a,b)=>Date.parse(b.valid_from)-Date.parse(a.valid_from)||Number(b.version)-Number(a.version))[0];
  if(!price||price.currency!=='KGS')return null;
  const amount=String(price.monthly_price);
  if(!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/.test(amount))return null;
  const [whole,fraction='']=amount.split('.');
  cents+=BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
 }
 return (cents/100n).toString()+'.'+(cents%100n).toString().padStart(2,'0');
}
function refreshDraftEstimate(form){
 const output=form.querySelector('#draft-estimate');
 const button=form.querySelector('button[type=submit]');
 const packageButton=form.querySelector('[data-package-save]');
 if(!output||!button)return;
 const checked=[...form.querySelectorAll('input[name=skus]:checked')].map(x=>x.value);
 const datesValid=validDraftPeriod(form.elements.period_start.value,form.elements.period_end.value);
 const price=datesValid?draftEstimate(state.draftPriceRows,checked,form.elements.period_start.value):null;
 output.textContent=!datesValid?t('draftDatesError'):!checked.length?t('draftSelectModules'):price===null?t('draftPriceUnavailable'):t('draftEstimate')+': '+price+' KGS · '+t('draftEstimateDisclaimer');
 button.disabled=price===null||form.dataset.saving==='true';
 if(packageButton)packageButton.disabled=price===null||form.dataset.saving==='true';
}
// UI-only package classification; the API still stores a versioned DRAFT title
// and explicit verified SKU IDs, never a made-up tariff entitlement.
function commercialStatusLabel(code){
 const labels={BETA:["Бета-версия","Бета-нуска","Beta"],RETIRED:["Выведен из каталога","Каталогдон чыгарылган","Retired"],SIGNED:["Подписан","Кол коюлган","Signed"],SUPERSEDED:["Заменён новой версией","Жаңы нуска менен алмаштырылган","Superseded"],TRIAL:["Пробный период","Сыноо мөөнөтү","Trial"],PAYMENT_DUE:["Ожидает оплаты","Төлөмдү күтүүдө","Payment due"],GRACE:["Льготный период","Жеңилдетилген мөөнөт","Grace period"],SUSPENDED:["Приостановлена","Убактылуу токтотулган","Suspended"],GRANDFATHERED:["На прежних условиях","Мурунку шарттарда","Legacy terms"],SHADOW:["Наблюдение без ограничений","Чектөөсүз байкоо","Monitor only"],ENFORCE:["Контроль доступа включён","Кирүү көзөмөлү күйгүзүлгөн","Access enforcement enabled"],AVAILABLE:['Доступен','Жеткиликтүү','Available'],PLANNED:['Запланирован','Пландалган','Planned'],ACTIVE:['Активна','Активдүү','Active'],PENDING:['Ожидает подключения','Туташууну күтүүдө','Pending connection'],ARCHIVED:['В архиве','Архивде','Archived'],DRAFT:['Черновик','Долбоор','Draft'],NON_ISSUABLE:['Предварительный, не к оплате','Алдын ала, төлөөгө болбойт','Preview, not payable'],ISSUED:['Выставлен','Берилди','Issued'],PARTIALLY_PAID:['Частично оплачен','Жарым-жартылай төлөндү','Partially paid'],PAID:['Оплачен','Төлөндү','Paid'],VOID:['Аннулирован','Жокко чыгарылды','Voided'],CANCELLED:['Отменён','Жокко чыгарылды','Cancelled'],OVERDUE:['Просрочен','Мөөнөтү өттү','Overdue'],OFF:['Отключён','Өчүрүлгөн','Disabled']};
 const idx=({ru:0,kg:1,en:2})[state.lang]??0;
 return Object.hasOwn(labels,code)?labels[code][idx]:['Неизвестный статус','Белгисиз абал','Unknown status'][idx];
}
function packageKindLabel(kind){
 const labels={BASE:{ru:'Базовый',kg:'Базалык',en:'Base'},BUSINESS:{ru:'Бизнес',kg:'Бизнес',en:'Business'},PREMIUM:{ru:'Премиум',kg:'Премиум',en:'Premium'},CUSTOM:{ru:'Индивидуальный',kg:'Жекече',en:'Custom'}};
 return Object.hasOwn(labels,kind)?(labels[kind][state.lang]||labels[kind].ru):String(kind??'—');
}
function commercialModuleLabel(code){
 const labels={"BASE_PMS":["Базовая PMS","Базалык PMS","Base PMS"],"QR_ZONE":["QR-зона","QR аймагы","QR zone"],"SERVICES":["Услуги","Кызматтар","Services"],"MARINA_AI":["MARINA AI","MARINA AI","MARINA AI"],"STAFF_PRO":["Управление персоналом Pro","Кызматкерлерди башкаруу Pro","Staff management Pro"],"WAREHOUSE":["Склад","Кампа","Inventory"],"RESTAURANT":["Ресторан","Ресторан","Restaurant"],"FINANCE_PRO":["Финансы Pro","Каржы Pro","Finance Pro"],"MULTI_HOTEL":["Управление сетью гостиниц","Мейманканалар тармагын башкаруу","Multi-hotel management"],"WHATSAPP_AI":["WhatsApp AI","WhatsApp AI","WhatsApp AI"],"HOUSEKEEPING":["Уборка номеров","Бөлмөлөрдү тазалоо","Housekeeping"],"ANALYTICS_PRO":["Аналитика Pro","Аналитика Pro","Analytics Pro"],"CRM_MARKETING":["CRM и маркетинг","CRM жана маркетинг","CRM and marketing"],"TRAVEL_AGENCY":["Туристическое агентство","Туристтик агенттик","Travel agency"],"ONLINE_BOOKING":["Онлайн-бронирование","Онлайн брондоо","Online booking"]};
 const index=({ru:0,kg:1,en:2})[state.lang]??0;
 return Object.hasOwn(labels,code)?labels[code][index]:String(code??'—');
}
function packageProposalTitle(kind,custom){
 if(!['BASE','BUSINESS','PREMIUM','CUSTOM'].includes(kind))return null;
 const title=String(custom||'').trim();
 if(kind==='CUSTOM')return title.length>=2&&title.length<=120?title:null;
 const result=!title||title===kind?kind:kind+' — '+title;
 return result.length<=120?result:null;
}
function applyPackageProposal(form){
 if(!form?.elements?.package_kind)return;
 const kind=form.elements.package_kind.value;
 const title=form.elements.title;
 if(!title)return;
 if(['BASE','BUSINESS','PREMIUM'].includes(title.value.trim())){
  title.value=kind==='CUSTOM'?'':kind;
 }else if(kind!=='CUSTOM' && !title.value.trim())title.value=kind;
 // Preserve explicitly entered custom names when switching package kind.
}
async function installationTrialPanel(){
 const labels={ru:{title:'Установка и пробный период',confirm:'Подтвердить завершение установки и настройки',from:'Начало пробного периода',until:'Окончание (не включительно)'},kg:{title:'Орнотуу жана сыноо мөөнөтү',confirm:'Орнотуу жана жөндөө аяктаганын ырастоо',from:'Сыноонун башталышы',until:'Аяктоо (бул күн кирбейт)'},en:{title:'Installation and trial',confirm:'Confirm installation and configuration complete',from:'Trial start',until:'End (exclusive)'}};
 const l=labels[state.lang]||labels.ru;
 const hotel=state.hotelId,r=await api('/v1/platform/installation-trial?hotel_id='+hotel);
 if(state.hotelId!==hotel)return '';
 if(r&&r.hotel_id!==hotel)throw Error(contractBalancesLabels().scope);
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+(r?'<div class="grid two">'+kv(l.from,r.trial_start)+kv(l.until,r.trial_end_exclusive)+'</div>':'<form id="hotel-installation-trial"><input type="hidden" name="hotel_id" value="'+safe(hotel)+'"><label class="check-row"><input type="checkbox" required>'+safe(l.confirm)+'</label><button class="primary" type="submit">'+safe(({ru:'Начать пробный период',kg:'Сыноо мөөнөтүн баштоо',en:'Start trial'})[state.lang])+'</button><div role="status" aria-live="polite"></div></form>')+'</section>';
}
async function saveInstallationTrial(form){
 const button=form.querySelector('button'),status=form.querySelector('[role=status]'),hotel=String(new FormData(form).get('hotel_id')||''),subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.view==='hotel'&&state.hotelId===hotel&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 if(button.disabled)return;
 if(!hotel||!current()){status.textContent=contractBalancesLabels().scope;return;}
 if(!form.reportValidity())return;
 button.disabled=true;
 try{const result=await saveQaCatalogAction('installation-trial',{hotel_id:hotel});if(!current())return;
 if(result.hotel_id!==hotel||result.entitlement_changed!==false||result.payment_collected!==false)throw Error(contractBalancesLabels().scope);
 await render();}
 catch(e){if(current())status.textContent=e.message;}
 finally{if(form.isConnected)button.disabled=false;}
}
async function launchOfferPanel(){
 const l=({ru:{title:'Стартовая акция',reserved:'Зарезервировано',available:'Свободно',slot:'Место',hotel:'Гостиница',note:'Резервация не подтверждает оплату или активацию.',annual:'Подписка за год',setup:'Внедрение'},kg:{title:'Баштапкы акция',reserved:'Ээлеген орундар',available:'Бош орундар',slot:'Орун',hotel:'Мейманкана',note:'Орун ээлөө төлөмдү же активдештирүүнү ырастабайт.',annual:'Жылдык жазылуу',setup:'Орнотуу'},en:{title:'Launch offer',reserved:'Reserved',available:'Available',slot:'Slot',hotel:'Hotel',note:'Reservation does not confirm payment or activation.',annual:'Annual subscription',setup:'Implementation'}})[state.lang];
 const r=await api('/v1/platform/launch-offer');
 return '<section class="panel"><h2>'+safe(l.title)+'</h2><div class="grid two">'+kv(l.reserved,r.reserved+' / '+r.capacity)+kv(l.available,r.available)+'</div>'+info(l.note,'info')+(r.reservations.length?table([l.slot,l.hotel,t('packageType'),l.annual,l.setup,t('periodStart')],r.reservations.map(x=>'<tr><td>'+safe(x.slot)+'</td><td>'+safe(x.display_name)+'</td><td>'+safe(packageKindLabel(x.package_kind))+'</td><td>'+money(x.subscription_term_total,'KGS')+'</td><td>'+money(x.implementation_total,'KGS')+'</td><td>'+safe(date(x.created_at))+'</td></tr>')):empty(t('noData')))+'</section>';
}
function commercialPackageContents(policy){
 const l=({ru:{title:'Состав тарифов',included:'Включено в стоимость',extra:'Дополнительные модули оплачиваются отдельно',note:'Коммерческий состав не подтверждает техническое подключение PMS.'},kg:{title:'Тарифтердин курамы',included:'Баасына кирет',extra:'Кошумча модулдар өзүнчө төлөнөт',note:'Коммерциялык курам PMS модулдарынын туташканын ырастабайт.'},en:{title:'Package contents',included:'Included in the price',extra:'Add-ons are priced separately',note:'Commercial package contents do not confirm PMS activation.'}})[state.lang];
 const rows=Object.entries(policy.monthly_packages);
 if(rows.some(([kind,p])=>!Array.isArray(p.modules)||new Set(p.modules).size!==p.modules.length||p.modules.some(code=>!Object.hasOwn(policy.module_monthly_prices,code))))throw Error(l.note);
 return '<section class="panel"><h3>'+safe(l.title)+'</h3>'+table([t('packageType'),l.included],rows.map(([kind,p])=>'<tr><td>'+safe(packageKindLabel(kind))+'</td><td>'+safe(['BASE_PMS',...p.modules].map(commercialModuleLabel).join(', '))+'</td></tr>'))+info(l.extra+'. '+l.note,'info')+'</section>';
}
function refreshCommercialExtras(form){
 const kind=form.elements.package_kind.value;
 for(const input of form.querySelectorAll('input[name="extras"]')){
  const included=JSON.parse(input.dataset.includedIn).includes(kind);
  input.disabled=included;
  if(included)input.checked=false;
  const label=input.closest('label').querySelector('[data-extra-price]');
  label.textContent=included?input.dataset.includedLabel:input.dataset.extraPrice;
 }
}
async function commercialHotelOfferForm(){
 const hotelId=state.hotelId;
 const r=await api('/v1/platform/commercial-policy'), p=r.policy;
 const labels={ru:{title:'Коммерческий тариф',note:'Предложение без активации подписки',extras:'Дополнительные модули'},kg:{title:'Коммерциялык тариф',note:'Жазылууну активдештирбеген сунуш',extras:'Кошумча модулдар'},en:{title:'Commercial tariff',note:'Offer without subscription activation',extras:'Additional modules'}};
 const l=labels[state.lang]||labels.ru;
 const includedLabel=({ru:'Включено в тариф',kg:'Тарифке кирет',en:'Included in package'})[state.lang],initialKind=Object.keys(p.monthly_packages)[0];
 return '<section class="panel gold"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+commercialPackageContents(p)+
 '<form id="hotel-commercial-offer" class="admin-form" data-hotel-id="'+safe(hotelId)+'"><input type="hidden" name="policy_version" value="'+safe(r.version)+'"><label>'+safe(t('packageType'))+'<select name="package_kind">'+Object.entries(p.monthly_packages).map(([k,v])=>'<option value="'+safe(k)+'">'+safe(packageKindLabel(k))+' · '+money(v.price??v.base_price,p.currency)+'</option>').join('')+'</select></label>'+
 '<label>'+safe(t('periodStart'))+'<input type="date" name="period_start" required value="'+safe(dateValue(2))+'"></label>'+
 '<fieldset><legend>'+safe(l.extras)+'</legend>'+Object.entries(p.module_monthly_prices).map(([k,v])=>{const includedIn=Object.keys(p.monthly_packages).filter(kind=>p.monthly_packages[kind].modules.includes(k)),included=includedIn.includes(initialKind),price=money(v,p.currency);return '<label class="check-row"><input type="checkbox" name="extras" value="'+safe(k)+'" data-included-in="'+safe(JSON.stringify(includedIn))+'" data-extra-price="'+safe(price)+'" data-included-label="'+safe(includedLabel)+'"'+(included?' disabled':'')+'><span>'+safe(commercialModuleLabel(k))+' · <span data-extra-price>'+safe(included?includedLabel:price)+'</span></span></label>';}).join('')+'</fieldset>'+
 '<label>'+safe(t('packageDiscount'))+'<input name="discount_pct" type="number" min="0" max="100" step="0.01" value="0" required></label>'+'<label>'+safe(t('packageCustomPrice'))+'<input name="custom_monthly_price" inputmode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" maxlength="15"></label><p>'+safe(t('packagePriceOverride'))+'</p><p class="renewal-context" role="status"></p>'+
 '<label>'+safe({ru:'Месяцев',kg:'Ай',en:'Months'}[state.lang]||'Месяцев')+'<select name="term_months">'+[1,3,6,12].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label><label class="check-row"><input type="checkbox" name="standard_term_discount">'+safe({ru:'Стандартная скидка за срок',kg:'Мөөнөт үчүн стандарттык арзандатуу',en:'Standard term discount'}[state.lang]||'Стандартная скидка')+'</label><label class="check-row"><input type="checkbox" name="launch_offer">'+safe({ru:'Стартовая акция: 40% на первый год (резервация)',kg:'Баштапкы акция: биринчи жылга 40% (орун ээлөө)',en:'Launch offer: 40% off first year (reservation)'}[state.lang]||'Launch offer')+'</label><label class="check-row"><input type="checkbox" name="include_implementation">'+safe({ru:'Включить внедрение',kg:'Орнотууну кошуу',en:'Include implementation'}[state.lang]||'Включить внедрение')+'</label><button class="primary" type="submit">'+safe(t('packageSave'))+'</button><div role="status" aria-live="polite"></div></form></section>';
}
async function saveCommercialHotelOffer(form){
 const d=new FormData(form),button=form.querySelector('button[type=submit]'),status=form.querySelector('div[role=status]'),hotelId=form.dataset.hotelId,subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.view==='hotel'&&state.hotelId===hotelId&&state.me?.role==='SUPER_ADMIN'&&!!subject&&state.me?.subject_id===subject;
 if(button.disabled||!form.reportValidity())return;
 if(!hotelId||!current()){status.textContent=contractBalancesLabels().scope;return;}
 button.disabled=true;
 try{
 const kind=String(d.get('package_kind')),custom=String(d.get('custom_monthly_price')||'').trim();
 if(custom&&(kind!=='CUSTOM'||Number(d.get('discount_pct'))!==0||d.has('standard_term_discount')||d.has('launch_offer')))throw Error(t('packagePriceOverride'));
 const payload={hotel_id:hotelId,package_kind:kind,title:kind,period_start:String(d.get('period_start')),skus:d.getAll('extras'),discount_pct:String(d.get('discount_pct')),trial_days:form.dataset.renewalPrepared==='true'?0:5,custom_monthly_price:custom||null,commercial_policy_version:Number(d.get('policy_version')),term_months:Number(d.get('term_months')),launch_offer:d.has('launch_offer'),standard_term_discount:d.has('standard_term_discount'),include_implementation:d.has('include_implementation')};
 const saved=await saveQaCatalogAction('tariff-packages',payload);
 if(!current())return;
 if(!saved?.id||saved.hotel_id!==hotelId||saved.package_kind!==kind||!Number.isInteger(saved.version)||saved.version<1||saved.period_start!==payload.period_start||saved.term_months!==payload.term_months||saved.trial_days!==payload.trial_days||saved.launch_offer_reserved!==payload.launch_offer||saved.currency!=='KGS'||saved.state!=='DRAFT'||saved.enforcement!=='OFF'||saved.subscription_activated!==false||saved.payments_enabled!==false||!Array.isArray(saved.items)||saved.items.some(x=>!x||x.commercial_policy_version!==payload.commercial_policy_version||x.currency!=='KGS')||!saved.items.some(x=>x.sku==='BASE_PMS')||payload.skus.some(k=>!saved.items.some(x=>x.sku===k))||(custom?partnerAmountCents(saved.custom_monthly_price)!==partnerAmountCents(custom):saved.custom_monthly_price!==null))throw Error(contractBalancesLabels().scope);
 await render();const result=main.querySelector('#hotel-commercial-offer');if(state.view==='hotel'&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&state.hotelId===hotelId&&result?.dataset.hotelId===hotelId)result.querySelector('div[role=status]').textContent=t('packageSaved');
 }catch(e){if(current())status.textContent=e.message;}finally{if(current())button.disabled=false;}
}
async function subscriptionDraftForm(){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_catalog_admin_enabled)
   return heading(t('configurationDraft'))+info(t('operationBlocked'));
 const hotel=state.hotelId;
 if(!hotel)return heading(t('configurationDraft'))+empty(t('noSelected'));
 const skuRows=await api('/v1/platform/catalog');
 if(state.hotelId!==hotel)return '';
 const allowed=skuRows.filter(r=>r.status==='AVAILABLE'&&!r.is_core&&(Array.isArray(r.price_options)?r.price_options.length:r.latest_price));
 state.draftPriceRows=allowed;
 if(!allowed.length)return heading(t('configurationDraft'))+info(t('noSelectable'))+
   '<button type="button" class="outline" data-view="hotel">'+safe(t('cancel'))+'</button>';
 const templates=await api('/v1/platform/tariff-templates');
 if(state.hotelId!==hotel)return '';
 const available=new Set(allowed.map(row=>row.sku));
 const templateOptions=templates.map(row=>'<option value="'+safe(row.id)+'" data-kind="'+safe(row.package_kind)+
   '" data-skus="'+safe(JSON.stringify(row.skus))+'"'+(row.skus.every(s=>available.has(s))?'':' disabled')+'>'+
   safe(packageKindLabel(row.package_kind))+' v'+safe(row.revision)+' · '+safe(row.skus.join(', '))+'</option>').join('');
 const checkboxes=allowed.map(r=>'<label class="check-row"><input type="checkbox" name="skus" value="'+safe(r.sku)+'"><span>'+safe(r.name)+' — '+safe(r.sku)+'</span></label>').join('');
 return heading(t('configurationDraft'),hotel)+info(t('draftOnly'),'info')+
 '<section class="panel gold"><form id="subscription-draft-form" data-hotel-id="'+safe(hotel)+'" class="admin-form">'+
 '<label>'+safe(t('sharedTemplate'))+'<select name="source_template_id"><option value="">'+safe(t('manualSelection'))+'</option>'+templateOptions+'</select></label>'+
 '<label>'+safe(t('packageType'))+'<select name="package_kind" required>'+
 '<option value="BASE">'+safe(packageKindLabel('BASE'))+'</option><option value="BUSINESS">'+safe(packageKindLabel('BUSINESS'))+'</option>'+
 '<option value="PREMIUM">'+safe(packageKindLabel('PREMIUM'))+'</option><option value="CUSTOM">'+safe(t('packageCustom'))+'</option></select></label>'+
 '<p class="muted">'+safe(t('packageNote'))+'</p>'+
 '<label>'+safe(t('packageLabel'))+'<input name="title" required maxlength="120" value="BASE"></label>'+
 '<label>'+safe(t('periodStart'))+'<input type="date" name="period_start" required value="'+safe(dateValue(2))+'"></label>'+
 '<label>'+safe(t('periodEnd'))+'<input type="date" name="period_end" required value="'+safe(dateValue(32))+'"></label>'+
 '<fieldset><legend>'+safe(t('selectFunctions'))+'</legend>'+checkboxes+'</fieldset>'+
 '<label>'+safe(t('packageDiscount'))+'<input name="discount_pct" inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,2})(?:[.][0-9]{1,2})?" value="0" required></label>'+
 '<label>'+safe(t('packageTrial'))+'<input name="trial_days" type="number" min="0" max="90" step="1" value="0" required></label>'+
 '<label>'+safe(t('packageCustomPrice'))+'<input name="custom_monthly_price" inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,11})(?:[.][0-9]{1,2})?" placeholder="CUSTOM"></label>'+
 '<div id="draft-estimate" role="status" aria-live="polite">'+safe(t('draftSelectModules'))+'</div>'+
 '<div class="formbar"><button class="primary" type="submit" disabled>'+safe(t('saveDraft'))+'</button>'+
 '<button class="outline" type="button" data-package-save="yes" disabled>'+safe(t('packageSave'))+'</button>'+
 '<button class="outline" type="button" data-view="hotel">'+safe(t('cancel'))+'</button></div>'+
 '<div id="admin-action-status" role="status" aria-live="polite"></div></form></section>';
}
async function submitAdminForm(form,kind){
 const button=kind==='package'?form.querySelector('[data-package-save]'):form.querySelector('[type=submit]');
 if(!button||form.dataset.saving==='true'||!form.reportValidity())return;
 form.dataset.saving='true';
 const submitButtons=[...form.querySelectorAll('button[type=submit], [data-package-save]')];
 for(const b of submitButtons)b.disabled=true;
 const result=form.querySelector('#admin-action-status');
 try {
  let data;
  if(kind==='sku'){
   data=await saveQaCatalogAction('catalog/skus',{
     sku:form.elements.sku.value.trim(),title:form.elements.title.value.trim(),
     capability_key:form.elements.capability_key.value.trim()});
   if(data.status!=='PLANNED')throw Error('Unexpected catalog state');
  } else if(kind==='price'){
   const dt=new Date(form.elements.valid_from.value+'+06:00');
   if(!Number.isFinite(dt.getTime()))throw Error('Invalid date');
   data=await saveQaCatalogAction('catalog/skus/'+state.priceSku+'/prices',{
     monthly_price:form.elements.monthly_price.value.trim(),currency:'KGS',
     valid_from:dt.toISOString()});
   if(data.entitlement_changed!==false)throw Error('Unexpected entitlement state');
  }else if(kind==='draft'||kind==='package'){
   const hotel=form.dataset.hotelId;
   if(!form.isConnected||!hotel||hotel!==state.hotelId)throw Error(t('noSelected'));
   const checked=[...form.querySelectorAll('input[name=skus]:checked')].map(x=>x.value);
   if(!checked.length)throw Error(t('draftSelectModules'));
   if(!validDraftPeriod(form.elements.period_start.value,form.elements.period_end.value))
     throw Error(t('draftDatesError'));
   if(draftEstimate(state.draftPriceRows,checked,form.elements.period_start.value)===null)
     throw Error(t('draftPriceUnavailable'));
   const proposalTitle=packageProposalTitle(form.elements.package_kind.value,form.elements.title.value);
   if(!proposalTitle)throw Error(t('packageTitleRequired'));
   if(kind==='package'){
     const discount=form.elements.discount_pct.value.trim();
     const trial=Number(form.elements.trial_days.value);
     const custom=form.elements.custom_monthly_price.value.trim()||null;
     if(!/^(?:0|[1-9][0-9]{0,2})(?:[.][0-9]{1,2})?$/.test(discount)||Number(discount)>100||
        !Number.isInteger(trial)||trial<0||trial>90||
        (custom!==null&&(form.elements.package_kind.value!=='CUSTOM'||Number(discount)!==0)))
       throw Error(t('packagePriceOverride'));
     data=await saveQaCatalogAction('tariff-packages',{
       hotel_id:hotel,package_kind:form.elements.package_kind.value,
       title:proposalTitle,period_start:form.elements.period_start.value,
       skus:checked,discount_pct:discount,trial_days:trial,
       ...(form.elements.source_template_id.value?{source_template_id:form.elements.source_template_id.value}:{}),
       custom_monthly_price:custom
     });
   } else {
     data=await saveQaCatalogAction('subscription-drafts',{
       hotel_id:hotel,title:proposalTitle,
       period_start:form.elements.period_start.value,period_end:form.elements.period_end.value,
       skus:checked});
   }
   if(data.state!=='DRAFT'||data.enforcement!=='OFF'||data.subscription_activated!==false)
     throw Error('Unexpected configuration state');
  }
  result.innerHTML=info(t(kind==='sku'?'notPublished':kind==='price'?'priceChanged':
    kind==='package'?'packageSaved':'draftCreated'),'info');
  button.disabled=true;form.reset();
  const packageBtn=form.querySelector('[data-package-save]');
  if(packageBtn)packageBtn.disabled=true;
 } catch(e){result.textContent=t('adminError')+': '+e.message;for(const b of submitButtons)b.disabled=false;}
 finally{delete form.dataset.saving;if(form.id==='subscription-draft-form')refreshDraftEstimate(form);else button.disabled=false;}
}

function frozenFinanceBadge(){
 return '<p class="financial-freeze"><span class="frozen-badge">'+safe(t('frozen'))+'</span> '+safe(t('footerFrozen'))+'</p>';
}
function qaFinancialProvenance(code='QA_ONLY'){
 const l=({ru:{qa:'Данные тестовой среды QA.',unreconciled:'Данные QA не сверены с банковскими операциями.',unknown:'Источник финансовых данных не подтверждён.'},kg:{qa:'QA сыноо чөйрөсүнүн маалыматтары.',unreconciled:'QA маалыматтары банк операциялары менен салыштырылган жок.',unknown:'Каржы маалыматтарынын булагы ырасталган жок.'},en:{qa:'QA test environment data.',unreconciled:'QA data has not been reconciled with bank transactions.',unknown:'Financial data source is unverified.'}})[state.lang];
 return code==='QA_ONLY_NOT_BANK_RECONCILED'?l.unreconciled:code==='QA_ONLY'?l.qa:l.unknown;
}
async function billingHold(){
 const badge=frozenFinanceBadge(),subject=state.me?.subject_id,serial=state.serial,l=invoiceRegistryLabels(),f=financeCenterLabels();
 if(state.me?.role!=='BILLING'||!subject)throw Error(t('accessDenied'));
 const current=()=>state.me?.role==='BILLING'&&state.me?.subject_id===subject&&state.view==='billing-hold'&&state.serial===serial;
 const intro=heading('BILLING',t('readOnly'))+badge+toolbar(false)+info(t('billingHold'),'info')+info(qaFinancialProvenance('QA_ONLY_NOT_BANK_RECONCILED'),'info');
 const note=({ru:'Для сверки требуется MFA и назначенная гостиница. Предварительные счета и реальные платежи исключены.',kg:'Салыштыруу үчүн MFA жана бекитилген мейманкана керек. Алдын ала эсептер жана чыныгы төлөмдөр кирбейт.',en:'Reconciliation requires MFA and an assigned hotel. Previews and real payments are excluded.'})[state.lang];
 let r;
 try{r=await api('/v1/platform/billing-review');}catch(e){if(!current())return '';if(e.status===403)return intro+info(note,'info');throw e;}
 if(!current())return '';
 const valid=x=>x.role==='BILLING'&&x.mode==='QA_READ_ONLY'&&x.data_provenance==='QA_ONLY_NOT_BANK_RECONCILED'&&x.payments_enabled===false&&x.payouts_enabled===false;
 if(!valid(r)||!Array.isArray(r.hotels)||r.hotels.some(h=>!state.me.hotels?.includes(h.id))||new Set(r.hotels.map(h=>h.id)).size!==r.hotels.length)throw Error(contractBalancesLabels().scope);
 if(!r.hotels.length)return intro+info(note,'info')+empty(t('noData'));
 const hotel=r.hotels.find(h=>h.id===state.billingHotel)?.id||r.hotels[0].id;
 const data=await api('/v1/platform/billing-review?hotel_id='+hotel);
 if(!current())return '';
 if(!valid(data)||data.hotel_id!==hotel||data.currency!=='KGS'||!Array.isArray(data.invoices)||data.invoices.length!==data.invoice_count||data.invoices.some(i=>i.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 if(!billingLedgerReconciles(data,hotel))throw Error(contractBalancesLabels().scope);
 const exportButton=data.invoices.length?'<button type="button" class="outline" data-billing-export="'+safe(JSON.stringify({subject,serial,hotel,invoices:data.invoices}))+'">'+safe(t('export'))+'</button>':'';
 const select='<label>'+safe(t('hotel'))+'<select data-billing-hotel>'+r.hotels.map(h=>'<option value="'+safe(h.id)+'"'+(hotel===h.id?' selected':'')+'>'+safe(h.display_name)+'</option>').join('')+'</select></label>';
 return intro+info(note,'info')+'<section class="panel"><h2>'+safe(l.title)+'</h2>'+select+exportButton+'<div class="grid two">'+kv(t('invoices'),data.invoice_count)+kv(t('total'),money(data.totals.amount_due,'KGS'))+kv(f.invoiceCash,money(data.totals.net_confirmed_cash,'KGS'))+kv(l.balance,money(data.totals.outstanding,'KGS'))+kv(l.credit,money(data.totals.unapplied_cash_credit,'KGS'))+kv(f.reconcile,data.reconciled?f.ok:f.bad)+'</div>'+(data.invoices.length?table([t('invoice'),t('status'),l.created,t('period'),t('total'),f.invoiceCash,l.balance,l.credit],data.invoices.map(i=>'<tr><td>'+safe(i.invoice_number)+'</td><td>'+safe(registryStatus(i.balance_status,l))+'</td><td>'+safe(date(i.issued_at))+'</td><td>'+safe(i.period_start)+' — '+safe(i.period_end)+'</td><td>'+money(i.amount_due,'KGS')+'</td><td>'+money(i.net_confirmed_cash,'KGS')+'</td><td>'+money(i.outstanding,'KGS')+'</td><td>'+money(i.unapplied_cash_credit,'KGS')+'</td></tr>')):empty(t('noData')))+'</section>';
}
function accessRosterLabels(){
 return ({
  ru:{nav:'Пользователи',title:'Роли и доступы',note:'Список учётных записей FLEX. Можно менять только привязку активного владельца к гостиницам; роль и состояние учётной записи здесь не меняются.',subject:'Участник',role:'Роль',state:'Доступ',active:'Активен',inactive:'Неактивен',hotels:'Гостиницы',noMembers:'Участников нет',readOnly:'Для этой учётной записи привязки гостиниц недоступны.',selectHotels:'Доступные гостиницы',saveGrants:'Сохранить доступ',saving:'Сохранение…',saved:'Доступ к гостиницам обновлён.',saveError:'Не удалось сохранить доступ. Проверьте права и повторите.'},
  kg:{nav:'Колдонуучулар',title:'Ролдор жана жеткиликтүүлүк',note:'FLEX каттоо эсептери. Активдүү мейманкана ээсинин мейманканаларга байланышын гана өзгөртүүгө болот; роль жана эсеп абалы өзгөрбөйт.',subject:'Катышуучу',role:'Роль',state:'Уруксат',active:'Активдүү',inactive:'Активдүү эмес',hotels:'Мейманканалар',noMembers:'Катышуучулар жок',readOnly:'Бул эсеп үчүн мейманкана байланышын өзгөртүү жеткиликсиз.',selectHotels:'Жеткиликтүү мейманканалар',saveGrants:'Уруксатты сактоо',saving:'Сакталууда…',saved:'Мейманкана уруксаты жаңыртылды.',saveError:'Уруксат сакталган жок. Укукту текшерип, кайра аракет кылыңыз.'},
  en:{nav:'Users',title:'Roles and access',note:'FLEX accounts. You can change hotel assignments for an active hotel owner only; account role and active state cannot be changed here.',subject:'Member',role:'Role',state:'Access',active:'Active',inactive:'Inactive',hotels:'Hotels',noMembers:'No members',readOnly:'Hotel assignment changes are unavailable for this account.',selectHotels:'Available hotels',saveGrants:'Save access',saving:'Saving…',saved:'Hotel access updated.',saveError:'Could not save access. Check authorization and retry.'}
 })[state.lang]||{nav:'Users',title:'Roles and access',note:'FLEX accounts.',subject:'Member',role:'Role',state:'Access',active:'Active',inactive:'Inactive',hotels:'Hotels',noMembers:'No members',readOnly:'Hotel assignment changes are unavailable.',selectHotels:'Available hotels',saveGrants:'Save access',saving:'Saving…',saved:'Hotel access updated.',saveError:'Could not save access.'};
}
function accessRosterResponseValid(r){
 if(!r||r.mode!=='QA_READ_ONLY'||r.payments_enabled!==false||r.payouts_enabled!==false||!Array.isArray(r.members)||!Array.isArray(r.available_hotels))return false;
 if(Object.keys(r).sort().join(',')!=='available_hotels,members,mode,payments_enabled,payouts_enabled')return false;
 const roles=new Set(['SUPER_ADMIN','BILLING','HOTEL_OWNER','SALES_AGENT','PARTNER','INVESTOR']);
 const validHotel=h=>h&&Object.keys(h).sort().join(',')==='hotel_id,hotel_name'&&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(h.hotel_id)&&typeof h.hotel_name==='string';
 if(!r.available_hotels.every(validHotel)||new Set(r.available_hotels.map(h=>h.hotel_id)).size!==r.available_hotels.length)return false;
 return r.members.every(m=>{
  if(!m||Object.keys(m).sort().join(',')!=='active,created_at,hotels,role,subject_id,updated_at'||
     typeof m.subject_id!=='string'||m.subject_id.length<2||m.subject_id.length>180||
     !/^[A-Za-z0-9_.:@/\\-]+$/.test(m.subject_id)||!roles.has(m.role)||typeof m.active!=='boolean'||
     typeof m.created_at!=='string'||Number.isNaN(Date.parse(m.created_at))||
     typeof m.updated_at!=='string'||Number.isNaN(Date.parse(m.updated_at))||!Array.isArray(m.hotels))return false;
  return m.hotels.every(validHotel)&&new Set(m.hotels.map(h=>h.hotel_id)).size===m.hotels.length&&m.hotels.every(h=>r.available_hotels.some(a=>a.hotel_id===h.hotel_id));
 });
}
async function accessRoster(){
 const subject=state.me?.subject_id,serial=state.serial,l=accessRosterLabels();
 if(state.me?.role!=='SUPER_ADMIN'||!subject)throw Error(t('accessDenied'));
 const current=()=>state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&state.view==='access-roster'&&state.serial===serial;
 const r=await api('/v1/platform/access-roster');
 if(!current())return '';
 if(!accessRosterResponseValid(r))throw Error(contractBalancesLabels().scope);
 const rows=r.members.map(m=>{
  const editable=state.status?.qa_catalog_admin_enabled===true&&m.role==='HOTEL_OWNER'&&m.active&&m.subject_id!==subject&&/^[A-Za-z0-9_.:@-]{2,180}$/.test(m.subject_id)&&r.available_hotels.length>0;
  const grants=editable?'<form class="owner-hotel-grants-form admin-form" data-subject="'+safe(m.subject_id)+'" data-actor="'+safe(subject)+'" data-serial="'+serial+'"><label>'+safe(l.selectHotels)+'<select name="hotel_ids" multiple required size="'+Math.min(6,Math.max(2,r.available_hotels.length))+'">'+r.available_hotels.map(h=>'<option value="'+safe(h.hotel_id)+'"'+(m.hotels.some(x=>x.hotel_id===h.hotel_id)?' selected':'')+'>'+safe(h.hotel_name)+'</option>').join('')+'</select></label><button class="outline" type="submit">'+safe(l.saveGrants)+'</button><p role="status" aria-live="polite"></p></form>':safe(l.readOnly);
  return '<tr><td>'+safe(m.subject_id)+'</td><td>'+safe(m.role)+'</td><td>'+safe(m.active?l.active:l.inactive)+'</td><td>'+safe(m.hotels.map(h=>h.hotel_name).join(', ')||'—')+'<div>'+grants+'</div></td></tr>';
 });
 return heading(l.title,l.note)+(rows.length?table([l.subject,l.role,l.state,l.hotels],rows):empty(l.noMembers));
}
async function saveOwnerHotelGrants(form){
 const l=accessRosterLabels(),button=form.querySelector('button[type="submit"]'),status=form.querySelector('[role="status"]');
 const actor=state.me?.subject_id,target=form.dataset.subject,serial=Number(form.dataset.serial);
 const current=()=>form.isConnected&&state.view==='access-roster'&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===actor&&actor===form.dataset.actor&&serial===state.serial;
 if(!current()||!target||target===actor)return;
 const hotelIds=[...form.elements.hotel_ids.selectedOptions].map(x=>x.value);
 if(!hotelIds.length||hotelIds.length>50||new Set(hotelIds).size!==hotelIds.length){status.textContent=l.saveError;return;}
 button.disabled=true;button.textContent=l.saving;
 try{
  const result=await saveQaCatalogAction('access-roster/owners/'+encodeURIComponent(target)+'/hotel-grants',{hotel_ids:hotelIds});
  if(!current()||result.mode!=='QA_ACCESS_UPDATED'||result.subject_id!==target||result.payments_enabled!==false||result.payouts_enabled!==false||!Array.isArray(result.hotels)||result.hotels.length!==hotelIds.length||!result.hotels.every(h=>hotelIds.includes(h.hotel_id)))throw Error('ACCESS_RESULT_SCOPE');
  await render();
 }catch{if(current())status.textContent=l.saveError;}
 finally{if(button.isConnected){button.disabled=false;button.textContent=l.saveGrants;}}
}
function billingLedgerReconciles(data,hotel){
 if(!data||data.hotel_id!==hotel||data.currency!=='KGS'||!Array.isArray(data.invoices)||data.invoice_count!==data.invoices.length||typeof data.reconciled!=='boolean')return false;
 const fields=['amount_due','net_confirmed_cash','net_applied_to_lines','outstanding','unapplied_cash_credit'],sum=Object.fromEntries(fields.map(k=>[k,0n])),ids=new Set();
 let reconciled=true;
 for(const row of data.invoices){
  if(!row||row.hotel_id!==hotel||row.currency!=='KGS'||typeof row.invoice_id!=='string'||!row.invoice_id||ids.has(row.invoice_id))return false;
  ids.add(row.invoice_id);
  const a=Object.fromEntries(fields.map(k=>[k,typeof row[k]==='string'?partnerAmountCents(row[k],true):null]));
  if(fields.some(k=>a[k]===null))return false;
  const ok=a.amount_due===a.net_applied_to_lines+a.outstanding&&a.net_confirmed_cash===a.net_applied_to_lines+a.unapplied_cash_credit;
  const status=!ok?'RECONCILIATION_ERROR':a.outstanding===0n?'PAID':a.net_applied_to_lines>0n?'PARTIALLY_PAID':'ISSUED';
  if(row.balance_status!==status)return false;
  reconciled=reconciled&&ok;
  for(const k of fields)sum[k]+=a[k];
 }
 return reconciled===data.reconciled&&fields.every(k=>typeof data.totals?.[k]==='string'&&sum[k]===partnerAmountCents(data.totals[k],true));
}

const profileCopy={
 ru:{title:'Мой профиль',name:'Имя и фамилия',email:'Электронная почта',role:'Роль',save:'Сохранить имя',saved:'Имя сохранено',failed:'Не удалось сохранить имя',unavailable:'Сессия недоступна. Войдите снова.',security:'Безопасность аккаунта',"newEmail": "Новая почта", "changeEmail": "Изменить почту", "checkInbox": "Проверьте новый почтовый ящик для подтверждения.", "currentPassword": "Текущий пароль", "newPassword": "Новый пароль", "changePassword": "Изменить пароль", "accountError": "Не удалось сохранить изменение. Проверьте данные."},
 kg:{title:'Менин профилим',name:'Аты-жөнү',email:'Электрондук почта',role:'Роль',save:'Атты сактоо',saved:'Аты сакталды',failed:'Атты сактоо мүмкүн болгон жок',unavailable:'Сессия жеткиликсиз. Кайра кириңиз.',security:'Аккаунттун коопсуздугу',"newEmail": "Жаңы электрондук почта", "changeEmail": "Почтаны өзгөртүү", "checkInbox": "Ырастоо үчүн жаңы почтаңызды текшериңиз.", "currentPassword": "Учурдагы сырсөз", "newPassword": "Жаңы сырсөз", "changePassword": "Сырсөздү өзгөртүү", "accountError": "Өзгөртүү сакталган жок. Маалыматтарды текшериңиз."},
 en:{title:'My profile',name:'Full name',email:'Email',role:'Role',save:'Save name',saved:'Name saved',failed:'Unable to save name',unavailable:'Session unavailable. Sign in again.',security:'Account security',"newEmail": "New email address", "changeEmail": "Change email", "checkInbox": "Check the new inbox to confirm your address.", "currentPassword": "Current password", "newPassword": "New password", "changePassword": "Change password", "accountError": "The change could not be saved. Check your details."}
};
const profileText=k=>(profileCopy[state.lang]||profileCopy.ru)[k];
async function profile(){
 const session=await identitySession();
 const p=profileText;
 if(!session?.user)return heading(p('title'))+info(p('unavailable'));
 return heading(p('title'))+'<section class="panel"><form id="flex-profile-form" class="admin-form"><label>'+safe(p('name'))+'<input name="name" required maxlength="120" autocomplete="name" value="'+safe(session.user.name)+'"></label><label>'+safe(p('email'))+'<input type="email" readonly value="'+safe(session.user.email)+'"></label><p>'+safe(p('role'))+': '+safe(state.me.role)+'</p><button class="primary" type="submit">'+safe(p('save'))+'</button><p role="status" id="flex-profile-result"></p></form></section><section class="panel"><h2>'+safe(p('security'))+'</h2><form id="profile-email" class="admin-form"><label>'+safe(p('newEmail'))+'<input required type="email" name="newEmail" autocomplete="email"></label><button class="outline" type="submit">'+safe(p('changeEmail'))+'</button><p role="status"></p></form><form id="profile-password" class="admin-form spacing-top"><label>'+safe(p('currentPassword'))+'<input required type="password" name="currentPassword" autocomplete="current-password"></label><label>'+safe(p('newPassword'))+'<input required type="password" name="newPassword" minlength="12" maxlength="128" autocomplete="new-password"></label><button class="outline" type="submit">'+safe(p('changePassword'))+'</button><p role="status"></p></form></section>';
}
async function saveProfile(form){
 const button=form.querySelector('button[type="submit"]'), result=form.querySelector('[role="status"]');
 button.disabled=true;
 try{const name=form.elements.name.value.trim();if(!name)throw Error('EMPTY_NAME');await identityRequest('update-user',{name});const refreshed=await identitySession();if(refreshed?.user)state.identitySession=refreshed;form.elements.name.value=name;result.textContent=profileText('saved');}catch{result.textContent=profileText('failed');}finally{button.disabled=false;}
}
async function saveAccountSettings(form) {
 const button=form.querySelector('button');
 const status=form.querySelector('[role="status"]');
 button.disabled=true;
 try {
   if(form.id==='profile-email') {
     await identityRequest('change-email',{newEmail:form.elements.newEmail.value.trim(),callbackURL:location.origin+'/'});
     form.reset();
     status.textContent=profileText('checkInbox');
   } else {
     await identityRequest('change-password',{currentPassword:form.elements.currentPassword.value,
       newPassword:form.elements.newPassword.value,revokeOtherSessions:true});
     form.reset();
     // Password change has already succeeded; do not report a logout failure as a failed change.
     try { await identityRequest('sign-out',{}); } catch { /* commercial logout still required */ }
     location.replace('/api/auth/logout');
     return;
   }
 } catch {
   status.textContent=profileText('accountError');
 } finally {
   button.disabled=false;
 }
}
function renderNav(){
 const r=state.me?.role;
 const activeView=r==='SUPER_ADMIN'?({hotel:'hotels','hotel-new':'hotels','hotel-link':'hotels','subscription-draft':'hotels','catalog-new':'catalog','catalog-price':'catalog','catalog-versions':'catalog'}[state.view]||state.view):state.view;
 const choices=r==='SUPER_ADMIN'?[['overview','overview','◈'],['hotels','hotels','⌂'],['catalog','catalog','◇'],['finance-center','financeCenter','▤'],['obligations','obligations','↗'],['access-roster','accessRoster','♙']]:
 r==='HOTEL_OWNER'?[['subscription','subscription','⌂'],['catalog','catalog','◇']]:
 r==='SALES_AGENT'||r==='INVESTOR'?[['earnings','earnings','↗']]:r==='PARTNER'?[['partner','partner','◇']]:r==='BILLING'?[['billing-hold','financeCenter','▤']]:[];
 if(state.me&&state.status?.identity_ready)choices.push(['profile','profile','◎']);
 nav.innerHTML=choices.map(([id,label,icon])=>'<button type="button" data-view="'+id+'" class="'+(activeView===id?'active':'')+'" aria-current="'+(activeView===id?'page':'false')+'"><span aria-hidden="true">'+icon+'</span>'+safe(label==='profile'?profileText('title'):label==='accessRoster'?accessRosterLabels().nav:t(label))+'</button>').join('');
 document.getElementById('session-button').textContent=t(state.me?'logout':'login');
 document.querySelectorAll('[data-i18n]').forEach(x=>x.textContent=t(x.dataset.i18n));
 const themeButton=document.getElementById('theme');themeButton.title=t('theme');themeButton.setAttribute('aria-label',t('theme'));themeButton.setAttribute('aria-pressed',String(state.theme==='light'));document.getElementById('lang').setAttribute('aria-label',t('lang'));nav.setAttribute('aria-label',t('navigation'));document.title=t('footerBrand');
}
function showLogin(){
 nav.innerHTML='';
 document.getElementById('session-button').textContent=t('login');
 const configured=state.status?.configured;
 if(state.status?.identity_ready) {
   if(state.status.password_login){main.innerHTML=identityPanel();return;}
   main.innerHTML=heading(identityText('heading'))+identityPanel()+
     info(safe(configured?t('loginPrompt'):t('configHelp')),'info');
   return;
 }
 main.innerHTML=heading(configured?t('loginPrompt'):t('notConfigured'))+
 '<div class="panel gold"><h2>'+safe(t('controlPlane'))+'</h2><p class="muted">'+safe(configured?t('loginPrompt'):t('configHelp'))+'</p>'+
 (configured?'<button class="primary" type="button" data-login="yes">'+safe(t('login'))+'</button>':'')+'</div>'+
 info(t(configured?'authRequired':'noLiveData'),'info');
}
function periodButtons(){return '<div class="period" role="group" aria-label="'+safe(t('period'))+'">'+[['day','periodDay'],['week','periodWeek'],['month','periodMonth']].map(([p,k])=>'<button type="button" data-period="'+p+'" class="'+(state.period===p?'active':'')+'" aria-pressed="'+String(state.period===p)+'">'+safe(t(k))+'</button>').join('')+'</div>'}
function errorPage(err){const msg=err?.status===403?t('accessDenied'):t('error');main.innerHTML=heading(msg)+info(err.message||msg,'error')+'<button class="outline" type="button" data-retry="1">'+safe(t('retry'))+'</button>';}
function financeCenterLabels(){
 return ({ru:{drafts:'Тестовые остатки · последние принятые предложения',ledger:'Реестр выставленных счетов QA',note:'Суммы только по гостиницам на текущей странице. Черновики не являются долгами, а реестр QA не подтверждает банковские поступления. История предыдущих версий доступна в карточке гостиницы.',subscription:'Подписка по предложению',setup:'Внедрение',cash:'Тестовые поступления',debt:'Тестовый остаток',credit:'Тестовая переплата',invoiceDebt:'Остаток по выставленным счетам QA',invoiceCash:'Поступления по реестру QA',preview:'Предварительные счета',trial:'Активные пробные периоды',actual:'Фактическая выручка',actualPayout:'Фактические выплаты',liability:'Подтверждённые обязательства',unknown:'Не подтверждено',previous:'Назад',next:'Далее',all:'Всего гостиниц',agents:'Активные агенты',investors:'Активные инвесторы',partners:'Активные партнёры',testPlan:'Тестовый план',reconcile:'Сверка реестра',ok:'Баланс сходится',bad:'Расхождение'},kg:{drafts:'Тесттик калдыктар · акыркы кабыл алынган сунуштар',ledger:'QA берилген эсептер реестри',note:'Суммалар ушул беттеги мейманканалар үчүн гана. Долбоор карыз эмес, QA реестри банк түшүүлөрүн ырастабайт.',subscription:'Сунуш боюнча жазылуу',setup:'Орнотуу',cash:'Тесттик түшүүлөр',debt:'Тесттик калдык',credit:'Тесттик ашыкча төлөм',invoiceDebt:'QA эсептеринин калдыгы',invoiceCash:'QA реестринин түшүүлөрү',preview:'Алдын ала эсептер',trial:'Активдүү сыноо мөөнөттөрү',actual:'Чыныгы киреше',actualPayout:'Чыныгы төлөмдөр',liability:'Ырасталган милдеттенмелер',unknown:'Ырасталган жок',previous:'Артка',next:'Алдыга',all:'Бардык мейманканалар',agents:'Активдүү агенттер',investors:'Активдүү инвесторлор',partners:'Активдүү өнөктөштөр',testPlan:'Тесттик план',reconcile:'Реестрди салыштыруу',ok:'Баланс туура',bad:'Айырма'},en:{drafts:'Test balances · latest accepted proposals',ledger:'Issued QA invoice ledger',note:'Totals cover hotels on this page only. Drafts are not receivables; the QA ledger is not bank-verified. Earlier versions remain in hotel history.',subscription:'Proposed subscription',setup:'Implementation',cash:'Test receipts',debt:'Test outstanding',credit:'Test credit',invoiceDebt:'Outstanding on issued QA invoices',invoiceCash:'QA ledger receipts',preview:'Invoice previews',trial:'Active trials',actual:'Actual revenue',actualPayout:'Actual payouts',liability:'Verified obligations',unknown:'Not verified',previous:'Previous',next:'Next',all:'Total hotels',agents:'Active agents',investors:'Active investors',partners:'Active partners',testPlan:'Test plan',reconcile:'Ledger reconciliation',ok:'Balanced',bad:'Discrepancy'}})[state.lang];
}
function historicalJournalLabels(){
 return ({ru:{title:'Все договоры с финансовыми операциями',note:'Отдельная сводка всех версий договоров с сохранёнными тестовыми операциями на этой странице. Не складывать с суммой последних предложений.',count:'Договоров с операциями',journal:'Финансовый журнал',date:'Дата операции',actor:'Кто внёс',select:'Выберите исходную оплату'},kg:{title:'Каржылык операциялары бар бардык келишимдер',note:'Бул беттеги сакталган тесттик операциялары бар бардык келишимдердин өзүнчө жыйынтыгы. Акыркы сунуштарга кошпоңуз.',count:'Операциялары бар келишимдер',journal:'Каржы журналы',date:'Операциянын күнү',actor:'Ким киргизди',select:'Баштапкы төлөмдү тандаңыз'},en:{title:'All agreements with financial events',note:'Separate totals for all agreement versions with saved synthetic events on this page. Do not add to latest-proposal totals.',count:'Agreements with events',journal:'Financial journal',date:'Event date',actor:'Recorded by',select:'Select original payment'}})[state.lang];
}
function invoiceRegistryLabels(){
 return ({ru:{title:'Реестр счетов',note:'Предварительные счета не подлежат оплате. Выставленные счета относятся к реестру QA, не к банковской сверке.',all:'Все документы',preview:'Предварительный',issued:'Выставлен',partial:'Частично оплачен',paid:'Оплачен',search:'Поиск по номеру или ID',net:'Без налога',tax:'Налог',balance:'Остаток',credit:'Переплата',created:'Дата документа',scope:'Гостиница (текущая страница)',shown:'Документов',journal:'Экспорт истории операций',detail:'Открыть договоры',unresolved:'Не рассчитан'},kg:{title:'Эсептер реестри',note:'Алдын ала эсептер төлөнбөйт. Берилген эсептер QA реестрине тиешелүү, банктык салыштыруу эмес.',all:'Бардык документтер',preview:'Алдын ала',issued:'Берилди',partial:'Жарым-жартылай төлөндү',paid:'Төлөндү',search:'Номери же ID боюнча издөө',net:'Салыксыз',tax:'Салык',balance:'Калдык',credit:'Ашыкча төлөм',created:'Документтин күнү',scope:'Мейманкана (учурдагы бет)',shown:'Документтер',journal:'Операциялардын тарыхын экспорттоо',detail:'Келишимдерди ачуу',unresolved:'Эсептелген жок'},en:{title:'Invoice registry',note:'Previews are not payable. Issued invoices belong to the QA ledger and are not bank-reconciled.',all:'All documents',preview:'Preview',issued:'Issued',partial:'Partially paid',paid:'Paid',search:'Search by number or ID',net:'Net',tax:'Tax',balance:'Outstanding',credit:'Credit',created:'Document date',scope:'Hotel (current page)',shown:'Documents',journal:'Export event history',detail:'Open agreements',unresolved:'Not calculated'}})[state.lang];
}
function registryStatus(x,l){const discrepancy=({ru:'Расхождение',kg:'Айырма',en:'Discrepancy'})[state.lang];return ({NON_ISSUABLE:l.preview,ISSUED:l.issued,PARTIALLY_PAID:l.partial,PAID:l.paid,RECONCILIATION_ERROR:discrepancy})[x]||commercialStatusLabel(x);}
async function invoiceRegistryPanel(hotel,hotels=null){
 const l=invoiceRegistryLabels();
 if(!hotel)return '';
 const [drafts,ledger]=await Promise.all([api('/v1/platform/agreement-drafts?hotel_id='+hotel),api('/v1/platform/financial-reconciliation?hotel_id='+hotel)]);
 if(ledger.hotel_id!==hotel||drafts.previews.some(p=>p.hotel_id!==hotel)||ledger.invoices.some(i=>i.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 const rows=[
  ...drafts.previews.map(p=>({id:p.id,number:p.id,status:'NON_ISSUABLE',created:p.created_at,period_start:p.period_start,period_end:p.period_end,net:p.amount_before_unresolved_taxes,tax:null,total:p.amount_before_unresolved_taxes,balance:null,credit:null,currency:p.currency,agreement:p.agreement_version_id})),
  ...ledger.invoices.map(i=>({id:i.invoice_id,number:i.invoice_number||i.invoice_id,status:i.balance_status||i.status,created:i.issued_at,period_start:i.period_start,period_end:i.period_end,net:i.net_amount,tax:i.tax_amount,total:i.total_amount??i.amount_due,balance:i.outstanding,credit:i.unapplied_cash_credit,currency:i.currency,agreement:i.agreement_version_id}))
 ].sort((a,b)=>String(b.created).localeCompare(String(a.created))||String(a.id).localeCompare(String(b.id)));
 const headers=[t('invoice'),t('status'),l.created,t('period'),l.net,l.tax,t('total'),l.balance,l.credit];
 const data=x=>[x.number,registryStatus(x.status,l),x.created,x.period_start+' — '+x.period_end,x.net,x.tax,x.total,x.balance,x.credit];
 const cells=x=>[safe(x.number),safe(registryStatus(x.status,l)),safe(date(x.created)),safe(x.period_start)+' — '+safe(x.period_end),money(x.net,x.currency),x.tax===null?safe(l.unresolved):money(x.tax,x.currency),money(x.total,x.currency),money(x.balance,x.currency),money(x.credit,x.currency)];
 const picker=hotels?'<label>'+safe(l.scope)+'<select data-invoice-registry-hotel>'+hotels.map(h=>'<option value="'+safe(h.id)+'"'+(h.id===hotel?' selected':'')+'>'+safe(h.display_name)+'</option>').join('')+'</select></label>':'';
 return '<section class="panel invoice-registry" data-hotel="'+safe(hotel)+'"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+
 '<div class="formbar">'+picker+'<select data-invoice-registry-status><option value="">'+safe(l.all)+'</option>'+['NON_ISSUABLE','ISSUED','PARTIALLY_PAID','PAID','RECONCILIATION_ERROR'].map(k=>'<option value="'+k+'">'+safe(registryStatus(k,l))+'</option>').join('')+'</select><input type="search" data-invoice-registry-search placeholder="'+safe(l.search)+'"><button type="button" class="outline" data-invoice-registry-export>'+safe(t('export'))+'</button><span data-invoice-registry-count>'+safe(l.shown)+': '+rows.length+'</span></div>'+
 (rows.length?table([...headers,t('actions')],rows.map(x=>'<tr data-registry-row="'+safe(JSON.stringify([x.id,x.agreement,x.currency,...data(x)]))+'" data-registry-status="'+safe(x.status)+'" data-registry-search="'+safe((x.id+' '+x.number+' '+x.agreement).toLowerCase())+'">'+cells(x).map(v=>'<td>'+v+'</td>').join('')+'<td>'+(x.status==='NON_ISSUABLE'?'<button type="button" class="outline" data-invoice-preview="'+safe(x.id)+'" data-preview-hotel="'+safe(hotel)+'">'+safe(invoiceDocumentLabels().download)+'</button>':'<button type="button" class="outline" data-finance-hotel="'+safe(hotel)+'" data-issued-invoice="'+safe(x.id)+'">'+safe(t('open'))+'</button>')+'</td></tr>')):empty(t('noData')))+'</section>';
}
function filterInvoiceRegistry(section){
 const status=section.querySelector('[data-invoice-registry-status]').value,search=section.querySelector('[data-invoice-registry-search]').value.trim().toLowerCase();
 let count=0;
 for(const row of section.querySelectorAll('[data-registry-row]')){row.hidden=!!((status&&row.dataset.registryStatus!==status)||(search&&!row.dataset.registrySearch.includes(search)));if(!row.hidden)count++;}
 section.querySelector('[data-invoice-registry-count]').textContent=invoiceRegistryLabels().shown+': '+count;
}
function exportInvoiceRegistry(section){
 if(!section?.isConnected||state.me?.role!=='SUPER_ADMIN')return;
 const hotel=section.dataset.hotel;
 if(state.view==='hotel'&&hotel!==state.hotelId)return;
 const l=invoiceRegistryLabels(),rows=[...section.querySelectorAll('[data-registry-row]')].filter(r=>!r.hidden).map(r=>['QA_ONLY_NOT_BANK_RECONCILED',hotel,...JSON.parse(r.dataset.registryRow)]);
 saveCsv('FLEX-QA-invoices-'+hotel,['Data provenance','Hotel ID','Document ID','Agreement ID','Currency',t('invoice'),t('status'),l.created,t('period'),l.net,l.tax,t('total'),l.balance,l.credit],rows);
}
function financeReportLabels(){
 return ({ru:{export:'Скачать финансовый отчёт по гостиницам',scope:'Текущая страница',agreement:'ID договора',planCash:'Поступления по последнему договору',planDebt:'Остаток по последнему договору',planCredit:'Переплата по последнему договору',historyCash:'Поступления по истории договоров',historyDebt:'Остаток по истории договоров',historyCredit:'Переплата по истории договоров',ledgerCredit:'Переплата по реестру счетов',basis:'Разделы отчёта не суммируются'},kg:{export:'Мейманканалар боюнча каржылык отчётту жүктөө',scope:'Учурдагы бет',agreement:'Келишим ID',planCash:'Акыркы келишим боюнча түшүүлөр',planDebt:'Акыркы келишим боюнча калдык',planCredit:'Акыркы келишим боюнча ашыкча төлөм',historyCash:'Келишимдер тарыхы боюнча түшүүлөр',historyDebt:'Келишимдер тарыхы боюнча калдык',historyCredit:'Келишимдер тарыхы боюнча ашыкча төлөм',ledgerCredit:'Эсептер реестри боюнча ашыкча төлөм',basis:'Отчёттун бөлүмдөрү кошулбайт'},en:{export:'Download hotel financial report',scope:'Current page',agreement:'Agreement ID',planCash:'Latest agreement receipts',planDebt:'Latest agreement outstanding',planCredit:'Latest agreement credit',historyCash:'Historical agreement receipts',historyDebt:'Historical agreement outstanding',historyCredit:'Historical agreement credit',ledgerCredit:'Invoice ledger credit',basis:'Report sections must not be added together'}})[state.lang];
}
function financeReportData(r){
 const l=financeCenterLabels(),x=financeReportLabels(),f=financeBreakdownLabels();
 return {subject:state.me?.subject_id,offset:r.offset,columns:['QA ONLY',x.scope,'Hotel ID',t('hotel'),t('status'),'Currency',x.agreement,l.subscription,l.setup,l.drafts+' · '+f.gross,l.drafts+' · '+f.refunded,x.planCash,x.planDebt,x.planCredit,historicalJournalLabels().journal+' · '+f.gross,historicalJournalLabels().journal+' · '+f.refunded,x.historyCash,x.historyDebt,x.historyCredit,t('invoices'),l.invoiceCash,l.invoiceDebt,x.ledgerCredit,l.reconcile,x.basis],rows:r.rows.map(h=>['QA_ONLY',String(r.offset+1)+'–'+String(r.offset+r.page_count)+' / '+String(r.hotel_count),h.id,h.display_name,h.status,r.currency,h.test_plan?.agreement_id??'',h.test_plan?.subscription??'',h.test_plan?.implementation??'',h.test_plan?.gross_simulated_receipts??'',h.test_plan?.total_simulated_refunds??'',h.test_plan?.net_simulated_cash??'',h.test_plan?.outstanding??'',h.test_plan?.credit??'',h.test_journal_totals?.gross_simulated_receipts??'',h.test_journal_totals?.total_simulated_refunds??'',h.test_journal_totals?.net_simulated_cash??'',h.test_journal_totals?.outstanding??'',h.test_journal_totals?.credit??'',h.ledger.invoice_count,h.ledger.net_confirmed_cash,h.ledger.outstanding,h.ledger.unapplied_cash_credit,h.ledger.reconciled?l.ok:l.bad,x.basis])};
}
async function exportAllHotelFinance(button){
 if(button.disabled||!button.isConnected||state.view!=='finance-center'||state.me?.role!=='SUPER_ADMIN')return;
 button.disabled=true;
 const lang=state.lang,view=state.view,subject=state.me?.subject_id;
 const current=()=>button.isConnected&&state.lang===lang&&state.view===view&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 const labels=({ru:{error:'Список гостиниц изменился. Обновите страницу и повторите выгрузку.',all:'Все гостиницы'},kg:{error:'Мейманканалардын тизмеси өзгөрдү. Бетти жаңыртып, кайра жүктөңүз.',all:'Бардык мейманканалар'},en:{error:'Hotel list changed. Refresh and export again.',all:'All hotels'}})[lang];
 try{
  let offset=0,total=null,columns=null,rows=[],seen=new Set();
  do{
   const page=await api('/v1/platform/commercial-center?offset='+offset);
   if(!current())return;
   if(total===null)total=page.hotel_count;
   if(page.hotel_count!==total||page.offset!==offset||!Number.isInteger(page.limit)||page.limit<=0||page.page_count!==page.rows.length||(!page.rows.length&&offset<total))throw Error(labels.error);
   const report=financeReportData(page);columns=report.columns;
   for(let i=0;i<page.rows.length;i++){
    const id=page.rows[i].id;if(seen.has(id))throw Error(labels.error);seen.add(id);
    const row=report.rows[i];row[1]=labels.all+' / '+total;rows.push(row);
   }
   offset+=page.limit;
  }while(offset<total);
  if(rows.length!==total)throw Error(labels.error);
  if(current())saveCsv('FLEX-QA-hotel-finance-all',columns,rows);
 }catch(e){if(current())main.insertAdjacentHTML('afterbegin',info(e.message,'error'));}
 finally{if(button.isConnected)button.disabled=false;}
}

function platformExpenseLabels(){
 return ({ru:{title:'Расходы платформы · QA',note:'Только тестовые операции всех гостиниц за выбранный период. Остаток после расходов не является прибылью; реальные выплаты и платежи отключены.',expense:'Расход',reversal:'Сторно',description:'Назначение расхода / причина сторно',amount:'Сумма, сом',gross:'Расходы',reversed:'Сторно расходов',net:'Чистые тестовые расходы',cash:'Нетто тестовых поступлений',balance:'Тестовый остаток после расходов',profit:'Фактическая прибыль',unknown:'Не подтверждена',save:'Записать тестовый расход',reverse:'Сторнировать',confirm:'Подтвердить полное сторно тестового расхода?',invalid:'Проверьте сумму и назначение.',previous:'Назад',next:'Далее'},kg:{title:'Платформанын чыгымдары · QA',note:'Тандалган мезгилдеги бардык мейманканалардын сыноо операциялары гана. Чыгымдардан кийинки калдык пайда эмес; чыныгы төлөмдөр өчүрүлгөн.',expense:'Чыгым',reversal:'Кайтарым жазуу',description:'Чыгымдын максаты / жокко чыгаруунун себеби',amount:'Сумма, сом',gross:'Чыгымдар',reversed:'Жокко чыгарылган чыгымдар',net:'Таза сыноо чыгымдары',cash:'Таза сыноо түшүүлөрү',balance:'Чыгымдардан кийинки сыноо калдыгы',profit:'Чыныгы пайда',unknown:'Ырасталган жок',save:'Сыноо чыгымын жазуу',reverse:'Жокко чыгаруу',confirm:'Сыноо чыгымын толук жокко чыгарууну ырастайсызбы?',invalid:'Сумманы жана максатын текшериңиз.',previous:'Артка',next:'Алдыга'},en:{title:'Platform expenses · QA',note:'Synthetic operations across all hotels for the selected period only. Cash after expenses is not profit; live payments and payouts remain disabled.',expense:'Expense',reversal:'Reversal',description:'Expense purpose / reversal reason',amount:'Amount, KGS',gross:'Expenses',reversed:'Expense reversals',net:'Net synthetic expenses',cash:'Net simulated receipts',balance:'Simulated cash after expenses',profit:'Actual profit',unknown:'Not verified',save:'Record test expense',reverse:'Reverse',confirm:'Confirm full reversal of this test expense?',invalid:'Check amount and description.',previous:'Previous',next:'Next'}})[state.lang];
}
function platformExpenseTotalsValid(r,period,offset){
 const signed=v=>typeof v==='string'&&v.startsWith('-')?(()=>{const n=partnerAmountCents(v.slice(1),true);return n===null?null:-n;})():typeof v==='string'?partnerAmountCents(v,true):null;
 if(!r||r.mode!=='SYNTHETIC_QA_ONLY'||r.currency!=='KGS'||r.period!==period||r.offset!==offset||r.actual_profit!==null||r.actual_expenses!==null||r.payments_enabled!==false||r.payouts_enabled!==false||!Array.isArray(r.events)||!Number.isSafeInteger(r.event_count)||r.event_count<0||r.events.length!==Math.min(100,Math.max(0,r.event_count-offset))||!/^\d{4}-\d{2}-\d{2}$/.test(r.period_start||'')||!/^\d{4}-\d{2}-\d{2}$/.test(r.period_end||'')||r.period_start>r.period_end)return false;
 const [g,v,n,c,b]=[r.expenses,r.reversals,r.net_expenses,r.net_simulated_cash,r.simulated_cash_after_expenses].map(signed);
 return [g,v,n,c,b].every(x=>x!==null)&&g>=0n&&v>=0n&&g-v===n&&c-n===b&&new Set(r.events.map(e=>e.event_id)).size===r.events.length&&r.events.every(e=>typeof e.event_id==='string'&&['EXPENSE','REVERSAL'].includes(e.kind)&&typeof e.description==='string'&&typeof e.reversed==='boolean'&&partnerAmountCents(e.amount)>0n&&(e.kind==='EXPENSE'?e.reverses_event_id===null:typeof e.reverses_event_id==='string'));
}
function platformExpenseReport(r,subject){
 const l=platformExpenseLabels();
 return {subject,period:r.period,start:r.period_start,end:r.period_end,columns:['QA ONLY',t('period'),'Start','End',t('status'),l.amount,'Currency','Provenance'],
 rows:[[l.gross,r.expenses],[l.reversed,r.reversals],[l.net,r.net_expenses],[l.cash,r.net_simulated_cash],[l.balance,r.simulated_cash_after_expenses],[l.profit,l.unknown]].map(([label,value])=>['QA_ONLY',r.period,r.period_start,r.period_end,label,value,'KGS','QA_ONLY_NOT_BANK_RECONCILED'])};
}
async function platformExpensePanel(){
 const l=platformExpenseLabels(),period=state.period,offset=state.expenseOffset||0,subject=state.me?.subject_id,serial=state.serial;
 if(state.me?.role!=='SUPER_ADMIN'||!subject||!state.status?.qa_catalog_admin_enabled)return '';
 const r=await api('/v1/platform/qa-platform-expenses?period='+period+'&offset='+offset);
 if(state.view!=='finance-center'||state.serial!==serial||state.me?.role!=='SUPER_ADMIN'||state.me?.subject_id!==subject||state.period!==period||(state.expenseOffset||0)!==offset)return '';
 if(!platformExpenseTotalsValid(r,period,offset))throw Error(contractBalancesLabels().scope);
 const report=platformExpenseReport(r,subject);
 const fields='<label>'+safe(l.description)+'<input name="description" required maxlength="500"></label>';
 const status='<div role="status" aria-live="polite"></div>';
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+periodButtons()+
 '<div class="grid two">'+kv(l.gross,money(r.expenses))+kv(l.reversed,money(r.reversals))+kv(l.net,money(r.net_expenses))+kv(l.cash,money(r.net_simulated_cash))+kv(l.balance,money(r.simulated_cash_after_expenses))+kv(l.profit,l.unknown)+'</div><button type="button" class="outline" data-expense-report="'+safe(JSON.stringify(report))+'">'+safe(t('export'))+' · '+safe(t('period'))+'</button>'+
 '<form class="platform-expense-form admin-form"><label>'+safe(l.amount)+'<input name="amount" required inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,11})(?:[.][0-9]{1,2})?"></label>'+fields+'<button class="primary" type="submit">'+safe(l.save)+'</button>'+status+'</form>'+
 (r.events.length?table([t('period'),t('status'),l.description,l.amount,t('actions')],r.events.map(e=>'<tr><td>'+safe(e.created_at)+'</td><td>'+safe(e.kind==='EXPENSE'?l.expense:l.reversal)+'</td><td>'+safe(e.description)+'</td><td>'+money(e.amount)+'</td><td>'+(e.kind==='EXPENSE'&&!e.reversed?'<form class="platform-expense-form" data-reverse="'+safe(e.event_id)+'" data-amount="'+safe(e.amount)+'">'+fields+'<button type="submit" class="outline">'+safe(l.reverse)+'</button>'+status+'</form>':'—')+'</td></tr>')):empty(t('noData')))+
 '<div class="formbar"><button type="button" class="outline" data-expense-offset="'+Math.max(0,offset-100)+'" '+(offset===0?'disabled':'')+'>'+safe(l.previous)+'</button><span>'+safe(r.events.length?offset+1:0)+' — '+safe(offset+r.events.length)+' / '+safe(r.event_count)+'</span><button type="button" class="outline" data-expense-offset="'+(offset+100)+'" '+(offset+100>=r.event_count?'disabled':'')+'>'+safe(l.next)+'</button></div></section>';
}
async function savePlatformExpense(form){
 const l=platformExpenseLabels(),subject=state.me?.subject_id,serial=state.serial,b=form.querySelector('button'),status=form.querySelector('[role=status]');
 const current=()=>form.isConnected&&state.view==='finance-center'&&state.serial===serial&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&!!subject;
 if(!current()||b.disabled)return;
 const data=new FormData(form),source=form.dataset.reverse||null,amount=String(source?form.dataset.amount:data.get('amount')||'').trim(),description=String(data.get('description')||'').trim();
 const cents=partnerAmountCents(amount);
 if(cents===null||cents<=0n||!description||description.length>500){status.textContent=l.invalid;return;}
 if(source&&!confirm(l.confirm))return;
 const signature=JSON.stringify([source,amount,description]);
 if(form.dataset.expenseSignature!==signature){form.dataset.expenseSignature=signature;form.dataset.expenseKey=crypto.randomUUID();}
 const payload={event_id:form.dataset.expenseKey,kind:source?'REVERSAL':'EXPENSE',amount,description,reverses_event_id:source};
 b.disabled=true;
 try{const r=await saveQaCatalogAction('qa-platform-expenses',payload);
 if(!current())return;
 if(r.mode!=='SYNTHETIC_QA_ONLY'||r.payments_enabled!==false||r.payouts_enabled!==false||r.event?.event_id!==payload.event_id||r.event.kind!==payload.kind||partnerAmountCents(r.event.amount)!==cents||r.event.description!==description||r.event.reverses_event_id!==source)throw Error(contractBalancesLabels().scope);
 state.expenseOffset=0;await render();
 }catch(e){if(current())status.textContent=e.message;}finally{if(current())b.disabled=false;}
}

async function financeCenter(){
 const l=financeCenterLabels(),offset=state.financeOffset||0,subject=state.me?.subject_id,serial=state.serial;
 if(state.me?.role!=='SUPER_ADMIN')throw Error(t('accessDenied'));
 const current=()=>state.view==='finance-center'&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&state.serial===serial&&(state.financeOffset||0)===offset;
 const r=await api('/v1/platform/commercial-center?offset='+offset);
 if(!current())return '';
 if(r.offset!==offset||r.currency!=='KGS'||!Array.isArray(r.rows)||r.page_count!==r.rows.length||new Set(r.rows.map(h=>h.id)).size!==r.rows.length)throw Error(contractBalancesLabels().scope);
 const d=r.test_plan_totals,g=r.ledger_totals,c=r.participant_counts,j=r.test_journal_totals,jl=historicalJournalLabels(),f=financeBreakdownLabels();
 const chosen=r.rows.find(h=>h.id===state.invoiceRegistryHotel)?.id||r.rows[0]?.id;
 const registry=chosen?await invoiceRegistryPanel(chosen,r.rows).catch(e=>info(e.message,'error')):'';
 const expenses=await platformExpensePanel().catch(e=>info(platformExpenseLabels().title+': '+e.message,'error'));
 if(!current())return '';
 return heading(t('financeCenter'),t('helpQa'))+toolbar(false)+info(l.note,'info')+(r.rows.length?'<div class="formbar"><button type="button" class="outline" data-finance-report="'+safe(JSON.stringify(financeReportData(r)))+'">'+safe(financeReportLabels().export)+'</button><button type="button" class="outline" data-finance-report-all>'+safe(({ru:'Отчёт по всем гостиницам',kg:'Бардык мейманканалар боюнча отчёт',en:'Report for all hotels'})[state.lang])+'</button></div>':'')+
 '<div class="grid spacing-top">'+metric(l.all,r.hotel_count)+metric(l.agents,c.active_agents)+metric(l.investors,c.active_investors)+metric(l.partners,c.active_partners)+'</div>'+
 '<section class="panel"><h2>'+safe(l.drafts)+'</h2><div class="grid two">'+kv(l.subscription,money(d.subscription))+kv(l.setup,money(d.implementation))+kv(f.gross,money(d.gross_simulated_receipts))+kv(f.refunded,money(d.total_simulated_refunds))+kv(l.cash,money(d.net_simulated_cash))+kv(l.debt,money(d.outstanding))+kv(l.credit,money(d.credit))+kv(l.preview,r.preview_count_on_page)+kv(l.trial,r.trial_active_on_page)+'</div></section>'+
 (j?'<section class="panel"><h2>'+safe(jl.title)+'</h2>'+info(jl.note,'info')+'<div class="grid two">'+kv(jl.count,r.test_journal_agreement_count)+kv(l.subscription,money(j.subscription))+kv(l.setup,money(j.implementation))+kv(f.gross,money(j.gross_simulated_receipts))+kv(f.refunded,money(j.total_simulated_refunds))+kv(l.cash,money(j.net_simulated_cash))+kv(l.debt,money(j.outstanding))+kv(l.credit,money(j.credit))+'</div></section>':'')+
 '<section class="panel"><h2>'+safe(l.ledger)+'</h2><div class="grid two">'+kv(t('invoices'),r.ledger_invoice_count)+kv(l.invoiceDebt,money(g.outstanding))+kv(l.invoiceCash,money(g.net_confirmed_cash))+kv(financeReportLabels().ledgerCredit,money(g.unapplied_cash_credit))+kv(l.reconcile,r.ledger_reconciled?l.ok:l.bad)+'</div></section>'+
 '<section class="panel"><h2>'+safe(t('hotels'))+'</h2>'+(r.rows.length?table([t('hotel'),t('status'),l.testPlan,l.debt,l.credit,jl.journal+' · '+f.gross,jl.journal+' · '+f.refunded,jl.journal+' · '+l.debt,jl.journal+' · '+l.credit,l.invoiceDebt,financeReportLabels().ledgerCredit,t('actions')],r.rows.map(h=>'<tr><td>'+safe(h.display_name)+'</td><td>'+safe(commercialStatusLabel(h.status))+'</td><td>'+safe(h.test_plan?packageKindLabel(h.test_plan.package_kind)+' · v'+h.test_plan.version:'—')+'</td><td>'+money(h.test_plan?.outstanding)+'</td><td>'+money(h.test_plan?.credit)+'</td><td>'+money(h.test_journal_totals?.gross_simulated_receipts)+'</td><td>'+money(h.test_journal_totals?.total_simulated_refunds)+'</td><td>'+money(h.test_journal_totals?.outstanding)+'</td><td>'+money(h.test_journal_totals?.credit)+'</td><td>'+money(h.ledger.outstanding)+'</td><td>'+money(h.ledger.unapplied_cash_credit)+'</td><td><button class="outline" type="button" data-finance-hotel="'+safe(h.id)+'">'+safe(t('open'))+'</button></td></tr>')):empty(t('noData')))+'<div class="formbar"><button class="outline" data-finance-offset="'+Math.max(0,offset-r.limit)+'" '+(offset===0?'disabled':'')+'>'+safe(l.previous)+'</button><span>'+safe(r.page_count?offset+1:0)+' — '+safe(offset+r.page_count)+' / '+safe(r.hotel_count)+'</span><button class="outline" data-finance-offset="'+(offset+r.limit)+'" '+(offset+r.limit>=r.hotel_count?'disabled':'')+'>'+safe(l.next)+'</button></div></section>'+
 expenses+registry+'<section class="panel"><div class="grid two">'+kv(l.actual,l.unknown)+kv(l.actualPayout,l.unknown)+kv(l.liability,l.unknown)+'</div><button class="outline" data-view="obligations">'+safe(t('obligations'))+'</button></section>';
}
function subscriptionNoticeLabels(){
 return ({ru:{title:'Сроки подписок',TERM_EXPIRED:'Подписка завершена',TERM_END:'Окончание подписки',GRACE_EXPIRED:'Льгота завершена',GRACE_END:'Окончание льготы',days:'дн. осталось',overdue:'дн. после окончания',today:'Сегодня',none:'Нет уведомлений на ближайшие 30 дней',scope:'Внутренние уведомления FLEX за 30 дней. Без отправки сообщений и блокировки PMS.',limit:'Показано'},kg:{title:'Жазылуулардын мөөнөтү',TERM_EXPIRED:'Жазылуу аяктады',TERM_END:'Жазылуунун аягы',GRACE_EXPIRED:'Жеңилдик аяктады',GRACE_END:'Жеңилдиктин аягы',days:'күн калды',overdue:'күн өттү',today:'Бүгүн',none:'Алдыдагы 30 күнгө билдирүү жок',scope:'FLEX ичиндеги 30 күндүк билдирүүлөр. PMS бөгөттөлбөйт, билдирүү жөнөтүлбөйт.',limit:'Көрсөтүлдү'},en:{title:'Subscription deadlines',TERM_EXPIRED:'Subscription ended',TERM_END:'Subscription ends',GRACE_EXPIRED:'Grace period ended',GRACE_END:'Grace period ends',days:'days remaining',overdue:'days past deadline',today:'Today',none:'No notices for the next 30 days',scope:'Internal FLEX notices for 30 days. No external delivery or PMS restriction.',limit:'Showing'}})[state.lang];
}
async function subscriptionNoticesPanel(){
 const l=subscriptionNoticeLabels(),r=await api('/v1/platform/subscription-notices');
 return '<section class="panel"><h2>'+safe(l.title)+' · '+safe(r.total)+'</h2>'+info(l.scope,'info')+(r.notices.length?table([t('hotel'),t('packageType'),t('status'),t('period'),t('actions')],r.notices.map(n=>'<tr><td>'+safe(n.display_name)+'</td><td>'+safe(packageKindLabel(n.package_kind))+'</td><td>'+safe(l[n.kind])+'</td><td>'+safe(n.due_on)+' · '+safe(n.days_remaining===0?l.today:n.days_remaining>0?n.days_remaining+' '+l.days:Math.abs(n.days_remaining)+' '+l.overdue)+'</td><td><button class="outline" type="button" data-notice-hotel="'+safe(n.hotel_id)+'">'+safe(t('open'))+'</button></td></tr>')):empty(l.none))+(r.total>r.notices.length?'<p>'+safe(l.limit)+' '+safe(r.notices.length)+' / '+safe(r.total)+'</p>':'')+'</section>';
}
function commercialAnalyticsLabels(){
 return ({ru:{title:'Коммерческие показатели FLEX',note:'Все гостиницы. Состояния подписок на сегодня; операции за выбранный период. Суммы QA не являются фактической выручкой или прибылью. Месячный эквивалент — сумма действующих тестовых подписок, делённая на срок в месяцах.',total:'Всего гостиниц',new:'Новые регистрации',active:'Активные гостиницы',pending:'Ожидают',archived:'Архив',current:'Действующие тестовые периоды',currentHotels:'Гостиницы с действующей тестовой подпиской',scheduled:'Будущие периоды',expired:'Завершённые периоды',grace:'Льгота',expiredGrace:'Льгота завершена',suspended:'Приостановлены',cancelled:'Отменены',trials:'Активные пробные периоды',monthly:'Месячный эквивалент QA',annual:'Годовой эквивалент QA',cash:'Тестовые операции за период',receipts:'Тестовые оплаты',refunds:'Тестовые возвраты',net:'Нетто тестовых оплат',partners:'Партнёрский журнал QA',accruals:'Начисления',reversals:'Сторно',payouts:'Тестовые выплаты',investors:'Инвестиционный журнал QA',contributions:'Тестовые взносы',daily:'Динамика оплат и расходов по дням',unknown:'Не подтверждено',profit:'Фактическая прибыль'},kg:{title:'FLEX коммерциялык көрсөткүчтөрү',note:'Бардык мейманканалар. Жазылуу абалы бүгүнкү күнгө, операциялар тандалган мөөнөткө. QA суммалары чыныгы киреше же пайда эмес.',total:'Бардык мейманканалар',new:'Жаңы каттоолор',active:'Активдүү мейманканалар',pending:'Күтүүдө',archived:'Архив',current:'Учурдагы тесттик мөөнөттөр',currentHotels:'Тесттик жазылуусу активдүү мейманканалар',scheduled:'Келечектеги мөөнөттөр',expired:'Аяктаган мөөнөттөр',grace:'Жеңилдик',expiredGrace:'Жеңилдик аяктады',suspended:'Токтотулган',cancelled:'Жокко чыгарылган',trials:'Активдүү сыноо мөөнөттөрү',monthly:'QA айлык эквиваленти',annual:'QA жылдык эквиваленти',cash:'Мезгилдеги тесттик операциялар',receipts:'Тесттик төлөмдөр',refunds:'Тесттик кайтаруулар',net:'Тесттик таза төлөмдөр',partners:'Өнөктөштүн QA журналы',accruals:'Эсептөөлөр',reversals:'Жокко чыгаруу',payouts:'Тесттик төлөмдөр',investors:'Инвестициялык QA журнал',contributions:'Тесттик салымдар',daily:'Күндүк төлөм жана чыгаша динамикасы',unknown:'Ырасталган жок',profit:'Чыныгы пайда'},en:{title:'FLEX commercial indicators',note:'All hotels. Subscription states as of today; events for selected period. QA totals are not actual revenue or profit. Monthly equivalent uses current synthetic term totals divided by their months.',total:'Total hotels',new:'New registrations',active:'Active hotels',pending:'Pending',archived:'Archived',current:'Current test terms',currentHotels:'Hotels with current test subscriptions',scheduled:'Scheduled terms',expired:'Expired terms',grace:'Grace',expiredGrace:'Grace expired',suspended:'Suspended',cancelled:'Cancelled',trials:'Active trials',monthly:'QA monthly equivalent',annual:'QA annualized equivalent',cash:'Period test cash events',receipts:'Test receipts',refunds:'Test refunds',net:'Net simulated receipts',partners:'Partner QA journal',accruals:'Accruals',reversals:'Reversals',payouts:'Test payouts',investors:'Investor QA journal',contributions:'Test contributions',daily:'Daily cash and expense trend',unknown:'Not verified',profit:'Actual profit'}})[state.lang];
}
function commercialCashReconciles(r){
 const dateMs=value=>{
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;
  const n=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:NaN;
 };
 const amount=value=>{
  if(typeof value!=='string'||! /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]{1,2})?$/.test(value))return null;
  const neg=value.startsWith('-'),[whole,frac='']=value.replace(/^-/,'').split('.');
  const n=BigInt(whole)*100n+BigInt(frac.padEnd(2,'0'));
  return neg?-n:n;
 };
 const start=dateMs(r.period_start),end=dateMs(r.period_end),day=86400000,count=(end-start)/day+1;
 if(!Number.isInteger(count)||count<1||count>31||r.as_of!==r.period_end||!Array.isArray(r.daily_cash)||r.daily_cash.length!==count)return false;
 if(r.period==='day'&&count!==1||r.period==='week'&&(count>7||new Date(start).getUTCDay()!==1)||r.period==='month'&&new Date(start).getUTCDate()!==1)return false;
 const parse=row=>{
  if(!row||!Number.isSafeInteger(row.event_count)||row.event_count<0)return null;
  const a=amount(row.receipts),b=amount(row.refunds),n=amount(row.net);
  return a!==null&&b!==null&&n!==null&&a>=0n&&b>=0n&&n===a-b&&(row.event_count!==0||a===0n&&b===0n)?[a,b,n,BigInt(row.event_count)]:null;
 };
 const totals=parse(r.cash);if(!totals)return false;
 const sums=[0n,0n,0n,0n];
 for(let i=0;i<count;i++){
  const row=r.daily_cash[i];if(dateMs(row?.day)!==start+i*day)return false;
  const values=parse(row);if(!values)return false;
  for(let j=0;j<4;j++)sums[j]+=values[j];
 }
 return sums.every((v,i)=>v===totals[i]);
}
function commercialExpenseReconciles(r){
 const e=r.expense_summary;
 const signed=v=>typeof v==='string'&&v.startsWith('-')?(()=>{const n=partnerAmountCents(v.slice(1),true);return n===null?null:-n;})():typeof v==='string'?partnerAmountCents(v,true):null;
 if(!e||!Number.isSafeInteger(e.event_count)||e.event_count<0)return false;
 const [g,v,n,b,c]=[e.expenses,e.reversals,e.net_expenses,e.simulated_cash_after_expenses,r.cash?.net].map(signed);
 return [g,v,n,b,c].every(x=>x!==null)&&g>=0n&&v>=0n&&g-v===n&&c-n===b&&(e.event_count!==0||g===0n&&v===0n);
}
function commercialDailyExpensesReconcile(r){
 if(!Array.isArray(r.daily_cash)||!r.expense_summary)return false;
 const signed=v=>{if(typeof v!=='string')return null;const n=partnerAmountCents(v.startsWith('-')?v.slice(1):v,true);return n===null?null:v.startsWith('-')?-n:n;};
 const keys=['expenses','expense_reversals','net_expenses','simulated_cash_after_expenses'],sum=[0n,0n,0n,0n];let events=0n;
 for(const row of r.daily_cash){
  const a=keys.map(k=>signed(row[k])),cash=signed(row.net);
  if(a.some(x=>x===null)||cash===null||a[0]<0n||a[1]<0n||a[0]-a[1]!==a[2]||cash-a[2]!==a[3]||!Number.isSafeInteger(row.expense_event_count)||row.expense_event_count<0||(row.expense_event_count===0&&(a[0]!==0n||a[1]!==0n)))return false;
  a.forEach((x,i)=>sum[i]+=x);events+=BigInt(row.expense_event_count);
 }
 const e=r.expense_summary;
 return Number.isSafeInteger(e.event_count)&&events===BigInt(e.event_count)&&[e.expenses,e.reversals,e.net_expenses,e.simulated_cash_after_expenses].every((v,i)=>signed(v)===sum[i]);
}
function commercialParticipantReconciles(r){
 const signed=v=>{if(typeof v!=='string')return null;const n=partnerAmountCents(v.startsWith('-')?v.slice(1):v,true);return n===null?null:v.startsWith('-')?-n:n;};
 const capital=r.investor_capital,investment=r.investor_journal,partner=r.partner_journal,balances=r.partner_balances;
 if(!capital||!investment||!partner||!balances)return false;
 const [o,c,p,b,rev,z,ic,ip]=[capital.opening,capital.contribution,capital.repaid,capital.bonus,capital.recorded_monthly_revenue,capital.closing,investment.contributions,investment.payouts].map(signed);
 if([o,c,p,b,rev,z,ic,ip].some(v=>v===null||v<0n)||o+c-p!==z||ic!==c||ip!==p+b)return false;
 const [po,pc,pp,pr,a,v,w]=[balances.opening,balances.closing,balances.payable,balances.recoverable,partner.accruals,partner.reversals,partner.payouts].map(signed);
 return [po,pc,pp,pr,a,v,w].every(n=>n!==null)&&[pp,pr,a,v,w].every(n=>n>=0n)&&po+a-v-w===pc&&pp-pr===pc;
}
function commercialTariffsReconcile(r){
 const kinds=['BASE','BUSINESS','PREMIUM','CUSTOM'],keys=['current_terms','scheduled_terms','expired_terms','grace_terms','expired_grace_terms','suspended_terms','cancelled_terms'];
 if(!r.terms||!Array.isArray(r.tariff_breakdown)||r.tariff_breakdown.length!==4)return false;
 const sums=Object.fromEntries(keys.map(k=>[k,0n]));let monthly=0n,annual=0n,hotels=0n;
 const cents=v=>typeof v==='string'?partnerAmountCents(v,true):null;
 for(let i=0;i<4;i++){
  const row=r.tariff_breakdown[i];
  if(!row||row.package_kind!==kinds[i]||[...keys,'current_hotels'].some(k=>!Number.isSafeInteger(row[k])||row[k]<0)||row.current_hotels>row.current_terms)return false;
  const m=cents(row.monthly_equivalent),a=cents(row.annualized_equivalent);
  if(m===null||a===null||a!==m*12n||(row.current_terms===0&&m!==0n))return false;
  for(const k of keys)sums[k]+=BigInt(row[k]);monthly+=m;annual+=a;hotels+=BigInt(row.current_hotels);
 }
 const q=r.terms;
 return keys.every(k=>Number.isSafeInteger(q[k])&&q[k]>=0&&sums[k]===BigInt(q[k]))&&Number.isSafeInteger(q.current_hotels)&&q.current_hotels>=0&&q.current_hotels<=q.current_terms&&BigInt(q.current_hotels)<=hotels&&r.tariff_breakdown.every(x=>x.current_hotels<=q.current_hotels)&&monthly===cents(q.monthly_equivalent)&&monthly===cents(r.monthly_equivalent)&&annual===cents(r.annualized_equivalent);
}
function commercialTariffLabels(){
 return ({ru:{title:'Структура тарифов QA',note:'Месячный эквивалент каждого действующего тестового периода округляется до тыйынов, годовой — месячная сумма × 12. Гостиница может учитываться в нескольких тарифах, общий счётчик уникален. Это не фактическая выручка.'},kg:{title:'QA тарифтеринин түзүмү',note:'Учурдагы ар бир тесттик мөөнөттүн айлык эквиваленти тыйынга чейин тегеректелет, жылдык сумма — айлык × 12. Мейманкана бир нече тарифте эсептелиши мүмкүн, жалпы саны уникалдуу. Бул чыныгы киреше эмес.'},en:{title:'QA tariff composition',note:'Each current test term monthly equivalent is rounded to cents of KGS, annualized as monthly × 12. A hotel can appear in multiple tariffs; the overall count is distinct. This is not actual revenue.'}})[state.lang];
}
function analyticsDailyExpenseLabel(){
 return ({ru:'Операции расходов',kg:'Чыгаша операциялары',en:'Expense events'})[state.lang];
}
function analyticsReportData(r){
 const l=commercialAnalyticsLabels(),e=platformExpenseLabels();
 return {subject:state.me?.subject_id,serial:state.serial,period:r.period,start:r.period_start,end:r.period_end,columns:['QA ONLY',t('period'),l.receipts,l.refunds,l.net,t('events'),e.gross,e.reversed,e.net,e.balance,analyticsDailyExpenseLabel(),'Period start','Period end','Currency','Provenance'],rows:r.daily_cash.map(x=>['QA_ONLY',x.day,x.receipts,x.refunds,x.net,x.event_count,x.expenses,x.expense_reversals,x.net_expenses,x.simulated_cash_after_expenses,x.expense_event_count,r.period_start,r.period_end,'KGS','QA_ONLY_NOT_BANK_RECONCILED'])};
}
async function commercialAnalyticsPanel(){
 const period=state.period,subject=state.me?.subject_id,serial=state.serial,l=commercialAnalyticsLabels();
 if(state.me?.role!=='SUPER_ADMIN'||!subject)throw Error(t('accessDenied'));
 const r=await api('/v1/platform/commercial-analytics?period='+period);
 if(state.period!==period||state.view!=='overview'||state.me?.role!=='SUPER_ADMIN'||state.me?.subject_id!==subject||state.serial!==serial)return '';
 if(r.period!==period||r.mode!=='SYNTHETIC_QA_ONLY'||r.payments_enabled!==false||r.payouts_enabled!==false||r.actual_revenue!==null||r.actual_profit!==null||r.actual_payouts!==null||!Array.isArray(r.daily_cash)||!r.hotel_counts||!r.terms||!r.cash||!r.partner_journal||!r.investor_journal||!commercialCashReconciles(r)||!commercialExpenseReconciles(r)||!commercialDailyExpensesReconcile(r)||!commercialParticipantReconciles(r)||!commercialTariffsReconcile(r))throw Error(contractBalancesLabels().scope);
 const h=r.hotel_counts,q=r.terms,c=r.cash,p=r.partner_journal,i=r.investor_journal,e=r.expense_summary,x=platformExpenseLabels();
 const cards=(pairs)=>'<div class="grid two">'+pairs.map(([key,v])=>kv(l[key],v)).join('')+'</div>';
 const m=v=>money(v,'KGS'),pl=partnerStatementLabels(),il=investorPeriodLabels(),pb=r.partner_balances,ic=r.investor_capital;
 const participantRows=[...['opening','closing','payable','recoverable'].map(k=>[l.partners,pl[k],pb[k]]),...['accruals','reversals','payouts'].map(k=>[l.partners,l[k],p[k]]),...['opening','contribution','repaid','bonus','recorded_monthly_revenue','closing'].map(k=>[l.investors,il[k],ic[k]])];
 const participantExport={subject,serial,period,start:r.period_start,end:r.period_end,rows:participantRows};
 const tl=commercialTariffLabels(),tk=['current_terms','current_hotels','scheduled_terms','expired_terms','grace_terms','expired_grace_terms','suspended_terms','cancelled_terms'],th=[l.current,l.currentHotels,l.scheduled,l.expired,l.grace,l.expiredGrace,l.suspended,l.cancelled];
 const tariffExport={subject,serial,period,asOf:r.as_of,rows:r.tariff_breakdown.map(v=>[v.package_kind,...tk.map(k=>v[k]),v.monthly_equivalent,v.annualized_equivalent])};
 const tariffPanel='<section class="panel"><h2>'+safe(tl.title)+'</h2><p>'+safe(r.as_of)+'</p>'+info(tl.note,'info')+table([t('catalog'),...th,l.monthly,l.annual],r.tariff_breakdown.map(v=>'<tr><td>'+safe(packageKindLabel(v.package_kind))+'</td>'+tk.map(k=>'<td>'+safe(v[k])+'</td>').join('')+'<td>'+m(v.monthly_equivalent)+'</td><td>'+m(v.annualized_equivalent)+'</td></tr>'))+'<button type="button" class="outline" data-tariff-analytics-export="'+safe(JSON.stringify(tariffExport))+'">'+safe(t('export'))+'</button></section>';
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+
 cards([['total',h.total],['new',h.new_in_period],['active',h.active],['pending',h.pending],['archived',h.archived],['trials',r.active_trials],['current',q.current_terms],['currentHotels',q.current_hotels],['scheduled',q.scheduled_terms],['expired',q.expired_terms],['grace',q.grace_terms],['expiredGrace',q.expired_grace_terms],['suspended',q.suspended_terms],['cancelled',q.cancelled_terms],['monthly',m(r.monthly_equivalent)],['annual',m(r.annualized_equivalent)],['profit',l.unknown]])+'</section>'+tariffPanel+
 '<section class="panel"><h2>'+safe(l.cash)+'</h2>'+cards([['receipts',m(c.receipts)],['refunds',m(c.refunds)],['net',m(c.net)]])+'<p>'+safe(r.period_start)+' — '+safe(r.period_end)+' · '+safe(t('events'))+': '+safe(c.event_count)+'</p><h3>'+safe(l.daily)+'</h3>'+((r.daily_cash||[]).length?table([t('period'),l.receipts,l.refunds,l.net,t('events'),x.gross,x.reversed,x.net,x.balance,analyticsDailyExpenseLabel()],r.daily_cash.map(d=>'<tr><td>'+safe(d.day)+'</td>'+['receipts','refunds','net'].map(k=>'<td>'+m(d[k])+'</td>').join('')+'<td>'+safe(d.event_count)+'</td>'+['expenses','expense_reversals','net_expenses','simulated_cash_after_expenses'].map(k=>'<td>'+m(d[k])+'</td>').join('')+'<td>'+safe(d.expense_event_count)+'</td></tr>')):empty(t('noData')))+'<button type="button" class="outline" data-analytics-export="'+safe(JSON.stringify(analyticsReportData(r)))+'">'+safe(t('export'))+'</button></section>'+
 '<section class="panel"><h2>'+safe(x.title)+'</h2>'+info(x.note,'info')+'<div class="grid two">'+kv(x.gross,m(e.expenses))+kv(x.reversed,m(e.reversals))+kv(x.net,m(e.net_expenses))+kv(x.cash,m(c.net))+kv(x.balance,m(e.simulated_cash_after_expenses))+kv(x.profit,x.unknown)+'</div><button type="button" class="outline" data-view="finance-center">'+safe(t('financeCenter'))+'</button></section>'+
 '<section class="panel"><h2>'+safe(l.partners)+'</h2>'+info(pl.note,'info')+cards([['accruals',m(p.accruals)],['reversals',m(p.reversals)],['payouts',m(p.payouts)]])+'<div class="grid two">'+['opening','closing','payable','recoverable'].map(k=>kv(pl[k],m(pb[k]))).join('')+'</div><h2>'+safe(l.investors)+'</h2>'+info(il.note,'info')+'<div class="grid two">'+['opening','contribution','repaid','bonus','recorded_monthly_revenue','closing'].map(k=>kv(il[k],m(ic[k]))).join('')+'</div><button type="button" class="outline" data-participant-analytics-export="'+safe(JSON.stringify(participantExport))+'">'+safe(t('export'))+'</button><button class="outline" data-view="obligations">'+safe(t('obligations'))+'</button></section>';
}
async function overview(){
 const results=await Promise.allSettled([loadHotelRegistry(),api('/v1/catalog'),api('/v1/platform/partner-earnings-summary?period='+state.period)]);
 const h=results[0].status==='fulfilled'?results[0].value:null;
 const c=results[1].status==='fulfilled'?results[1].value:null;
 const e=results[2].status==='fulfilled'?results[2].value:null;
 if(!h&&!c&&!e) throw results[0].reason;
 const analytics=state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled?await commercialAnalyticsPanel().catch(err=>info(commercialAnalyticsLabels().title+': '+err.message,'error')):'';
 const notices=state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled?await subscriptionNoticesPanel().catch(err=>info(subscriptionNoticeLabels().title+': '+err.message,'error')):'';
 const sectionNames=[t('hotels'),t('features'),t('obligations')];
 const degraded=results.map((r,i)=>r.status==='rejected'
   ?info(t('error')+': '+sectionNames[i]+' (HTTP '+safe(r.reason?.status||'—')+')','error'):'').join('');
 return heading(t('welcome'),t('helpQa'))+degraded+periodButtons()+'<div class="grid spacing-top">'+metric(t('activeHotels'),h?h.filter(x=>x.status==='ACTIVE').length:'—','cyan-text')+
 metric(t('activeSku'),c?.length??'—','gold-text')+metric(t('groups'),e?.groups?.length??'—')+'</div>'+
 '<div class="grid two"><section class="panel"><h2>'+safe(t('hotels'))+'</h2>'+(h===null?info(t('error'),'error'):h.length?hotelTable(h.slice(0,5)):empty(t('noHotels')))+
 '<button class="subtle" type="button" data-view="hotels">'+safe(t('back'))+' →</button></section><section class="panel"><h2>'+safe(t('obligations'))+'</h2>'+
 (e?earningsSummary(e):info(t('error'),'error'))+'<button class="subtle" type="button" data-view="obligations">'+safe(t('go'))+' →</button></section></div>'+
 analytics+notices+info(t('warning'),'info');
}
function hotelTable(items){return table([t('hotel'),t('status'),t('currency'),t('actions')],items.map(h=>'<tr><td>'+safe(h.name)+'</td><td><span class="chip">'+safe(commercialStatusLabel(h.status))+'</span></td><td>'+safe(h.currency)+'</td><td><button class="subtle" type="button" data-hotel="'+safe(h.id)+'">'+safe(t('open'))+' →</button></td></tr>'))}
function filterHotelRows(){
 const rows=main.querySelectorAll('tbody tr');let count=0;
 for(const tr of rows){tr.hidden=!String(tr.querySelector('td')?.textContent||'').toLocaleLowerCase().includes(state.search.trim().toLocaleLowerCase());if(!tr.hidden)count++;}
 const badge=main.querySelector('#hotel-count');if(badge)badge.textContent=count+' / '+badge.dataset.total;
 const none=main.querySelector('#hotel-empty');if(none)none.hidden=count!==0;
}
async function hotelList(){
 const hotels=await loadHotelRegistry();
 const filtered=hotels.filter(h=>!state.hotelStatus||h.status===state.hotelStatus);
 const visible=hotelRegistryFilter(hotels,state.hotelStatus,state.search);
 const statuses=[...new Set(hotels.map(h=>h.status))].sort();
 const searchbar='<div class="formbar"><div class="formbar"><input id="hotel-search" type="search" placeholder="'+safe(t('search'))+'" value="'+safe(state.search)+'"><select id="hotel-status"><option value="">'+safe(t('allStatuses'))+'</option>'+
 statuses.map(s=>'<option value="'+safe(s)+'" '+(state.hotelStatus===s?'selected':'')+'>'+safe(s)+'</option>').join('')+'</select></div><span class="role-mark" id="hotel-count" data-total="'+safe(hotels.length)+'">'+safe(visible.length)+' / '+safe(hotels.length)+'</span></div>';
 const create=state.status?.qa_onboarding_enabled?'<button class="primary" type="button" data-view="hotel-new">+ '+safe(t('addHotel'))+'</button>':
 '<button class="outline" type="button" disabled title="'+safe(t('notEnabled'))+'">+ '+safe(t('addHotel'))+'</button>';
 return heading(t('hotelList'),t('helpQa'))+'<div class="formbar">'+create+toolbar()+'</div>'+searchbar+
 (state.lastCreated?info(t('created'),'info'):'')+
 '<section class="panel">'+(filtered.length?hotelTable(filtered):'')+'<div id="hotel-empty" '+(visible.length?'hidden':'')+'>'+empty(t('noHotels'))+'</div></section>';
}
// Read-only hotel cards must not report outages as missing commercial data.
// Only an explicit 404 on the subscription GET is a legitimate empty state.
function hotelReadResult(result,allowNotFound=false){
 if(result.status==='fulfilled')return result.value;
 if(allowNotFound&&result.reason?.status===404)return null;
 throw result.reason||Error('HOTEL_READ_FAILED');
}
function hotelEditText(key){
 const labels={ru:{edit:'Редактировать гостиницу',save:'Сохранить',saved:'Название сохранено'},kg:{edit:'Мейманкананы түзөтүү',save:'Сактоо',saved:'Аталышы сакталды'},en:{edit:'Edit hotel',save:'Save',saved:'Hotel name saved'}};
 return (labels[state.lang]||labels.ru)[key];
}
async function hotelNameForm(id,knownHotel=null){
 if(state.me?.role!=='SUPER_ADMIN'||!state.status?.qa_onboarding_enabled)return '';
 const hotel=knownHotel||await loadHotelRegistry().then(rows=>rows.find(h=>h.id===id));
 if(!hotel||!['PENDING','ACTIVE'].includes(hotel.status))return '';
 return '<section class="panel spacing-top"><h2>'+safe(hotelEditText('edit'))+'</h2><form id="hotel-name-form" data-id="'+safe(id)+'">'+
 '<label for="hotel-edit-name">'+safe(t('name'))+'</label><br><input id="hotel-edit-name" name="display_name" required minlength="2" maxlength="180" value="'+safe(hotel.name)+'">'+
 '<input type="hidden" name="expected_name" value="'+safe(hotel.name)+'"><div class="formbar"><button class="primary" type="submit">'+safe(hotelEditText('save'))+'</button></div>'+
 '<div role="status" aria-live="polite"></div></form></section>';
}
async function submitHotelName(form){
 const button=form.querySelector('button[type=submit]'),output=form.querySelector('[role=status]'),hotel=form.dataset.id,subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.hotelId===hotel&&state.view==='hotel'&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 if(button.disabled)return;
 if(!hotel||!current()){output.textContent=contractBalancesLabels().scope;return;}
 const payload={display_name:form.elements.display_name.value.trim(),expected_name:form.elements.expected_name.value};
 button.disabled=true;
 try{
  const result=await postQaLink('hotels/'+hotel+'/name',payload);
  if(!current())return;
  if(result.hotel_id!==hotel||typeof result.name!=='string')throw Error(contractBalancesLabels().scope);
  form.elements.expected_name.value=result.name;form.elements.display_name.value=result.name;
  output.textContent=hotelEditText('saved');
  const subtitle=main.querySelector('.page-header .muted');if(subtitle)subtitle.textContent=result.name+' · '+(result.status||'');
 }catch(e){if(current())output.textContent=t('error')+': '+e.message;}
 finally{if(form.isConnected)button.disabled=false;}
}

function customerLabels(){
 return ({ru:{profile:'Контакты гостиницы',contact_name:'Контактное лицо',contact_email:'Email',contact_phone:'Телефон',responsible_name:'Ответственный',save:'Сохранить изменения',history:'История контактов',agreements:'Договоры',draft:'Создать черновик договора',preview:'Создать предварительный счёт',previews:'Предварительные счета',note:'Черновики не подписаны. Налоги не рассчитаны. Оплата и активация отключены.',offer:'Тарифное предложение'},kg:{profile:'Мейманкананын байланыштары',contact_name:'Байланыш адамы',contact_email:'Email',contact_phone:'Телефон',responsible_name:'Жооптуу адам',save:'Өзгөртүүлөрдү сактоо',history:'Байланыштардын тарыхы',agreements:'Келишимдер',draft:'Келишимдин долбоорун түзүү',preview:'Алдын ала эсеп түзүү',previews:'Алдын ала эсептер',note:'Долбоорлорго кол коюлган эмес. Салыктар эсептелген жок. Төлөм жана активдештирүү өчүрүлгөн.',offer:'Тарифтик сунуш'},en:{profile:'Hotel contacts',contact_name:'Contact person',contact_email:'Email',contact_phone:'Phone',responsible_name:'Responsible person',save:'Save changes',history:'Contact history',agreements:'Agreements',draft:'Create agreement draft',preview:'Create invoice preview',previews:'Invoice previews',note:'Drafts are unsigned. Taxes are not calculated. Payments and activation are disabled.',offer:'Tariff offer'}})[state.lang];
}
async function customerProfilePanel(historyOnly=false){
 const hotelId=state.hotelId,l=customerLabels(),r=await api('/v1/platform/customer-profile?hotel_id='+hotelId),p=r.current||{};
 if(state.hotelId!==hotelId)return '';
 if((r.current&&r.current.hotel_id!==hotelId)||!Array.isArray(r.history)||r.history.some(x=>x.hotel_id!==hotelId))throw Error(contractBalancesLabels().scope);
 const fields=['contact_name','contact_email','contact_phone','responsible_name'];
 return '<section class="panel"><h2>'+safe(historyOnly?l.history:l.profile)+'</h2>'+
 (historyOnly?(r.history.length?table([t('skuVersion'),...fields.map(k=>l[k]),t('periodStart')],r.history.map(x=>'<tr><td>'+safe(x.version)+'</td>'+fields.map(k=>'<td>'+safe(x[k]||'—')+'</td>').join('')+'<td>'+safe(date(x.created_at))+'</td></tr>')):empty(t('noData'))):
 '<form id="customer-profile-form" class="admin-form" data-hotel-id="'+safe(hotelId)+'"><input type="hidden" name="expected_version" value="'+safe(p.version||0)+'">'+fields.map(k=>'<label>'+safe(l[k])+'<input name="'+k+'" type="'+(k==='contact_email'?'email':k==='contact_phone'?'tel':'text')+'" maxlength="'+({contact_name:180,contact_email:254,contact_phone:40,responsible_name:180}[k])+'" value="'+safe(p[k]||'')+'"></label>').join('')+'<button class="primary" type="submit">'+safe(l.save)+'</button><div role="status" aria-live="polite"></div></form>')+'</section>';
}
function customerAcceptanceLabels(){
 return ({ru:{title:'Подтверждение условий',accept:'Подтвердить условия',check:'Я ознакомился с указанными условиями и принимаю их. Это не юридическая подпись.',accepted:'Условия подтверждены клиентом',note:'Подтверждение не активирует подписку и не создаёт платёж.',setup:'Внедрение',modules:'Модули'},kg:{title:'Шарттарды ырастоо',accept:'Шарттарды ырастоо',check:'Көрсөтүлгөн шарттарды окуп, кабыл алдым. Бул юридикалык кол тамга эмес.',accepted:'Кардар шарттарды ырастаган',note:'Ырастоо жазылууну иштетпейт жана төлөм түзбөйт.',setup:'Орнотуу',modules:'Модулдар'},en:{title:'Confirm commercial terms',accept:'Accept terms',check:'I have reviewed and accept the displayed terms. This is not a legal signature.',accepted:'Customer accepted terms',note:'Acceptance does not activate a subscription or create a payment.',setup:'Implementation',modules:'Modules'}})[state.lang];
}
function customerContractModules(items){
 const l=({ru:{name:'Модуль',type:'Условия',price:'Цена в месяц до скидки',included:'Включён в тариф',extra:'Дополнительный модуль',note:'Состав предложения или принятых условий. Фактическое подключение функций PMS этим не подтверждается.'},kg:{name:'Модуль',type:'Шарттар',price:'Арзандатууга чейинки айлык баа',included:'Тарифке кирет',extra:'Кошумча модуль',note:'Сунуштун же кабыл алынган шарттардын курамы. PMS функцияларынын туташканы муну менен ырасталбайт.'},en:{name:'Module',type:'Terms',price:'Monthly price before discount',included:'Included in package',extra:'Add-on',note:'Offer or accepted terms only. This does not confirm activation of PMS features.'}})[state.lang];
 if(!Array.isArray(items)||items.some(x=>!x||typeof x.sku!=='string'||!x.sku||x.currency!=='KGS'||x.monthly_price===null||x.monthly_price===undefined||!/^\d+(?:\.\d{1,2})?$/.test(String(x.monthly_price)))||new Set(items.map(x=>x.sku)).size!==items.length)throw Error(contractBalancesLabels().scope);
 return (items.length?table([l.name,l.type,l.price],items.map(x=>'<tr><td>'+safe(commercialModuleLabel(x.sku))+'</td><td>'+safe(x.sku==='BASE_PMS'||x.included_in_package===true?l.included:l.extra)+'</td><td>'+money(x.monthly_price,x.currency)+'</td></tr>')):empty(t('noData')))+info(l.note,'info');
}
async function ownerInvoicePreviewPanel(){
 const hotel=state.hotelId,principal=state.me,subject=principal?.subject_id,l=invoiceDocumentLabels();
 if(principal?.role!=='HOTEL_OWNER'||!subject||!principal.hotels?.includes(hotel))return '';
 const r=await api('/v1/platform/customer-invoice-previews?hotel_id='+hotel);
 if(state.me!==principal||state.me?.subject_id!==subject||state.hotelId!==hotel||!state.me.hotels?.includes(hotel))return '';
 if(r.hotel_id!==hotel||r.payments_enabled!==false||r.invoice_issuance_enabled!==false||!Array.isArray(r.previews)||!Array.isArray(r.agreements)||r.previews.some(p=>p.hotel_id!==hotel||p.status!=='NON_ISSUABLE'||p.tax_status!=='NOT_CALCULATED'||p.currency!=='KGS'||!r.agreements.some(a=>a.id===p.agreement_version_id&&a.hotel_id===hotel&&a.terms_digest===p.quote_sha256))||r.agreements.some(a=>a.hotel_id!==hotel))throw Error(l.error);
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.warning,'info')+(r.previews.length?table([t('period'),t('total'),t('status'),t('actions')],r.previews.map(p=>'<tr><td>'+safe(p.period_start)+' — '+safe(p.period_end)+'</td><td>'+money(p.amount_before_unresolved_taxes,p.currency)+'</td><td>'+safe(commercialStatusLabel(p.status))+'</td><td><button type="button" class="outline" data-invoice-preview="'+safe(p.id)+'">'+safe(l.download)+'</button></td></tr>')):empty(t('noData')))+'</section>';
}
async function customerAcceptancePanel(){
 const hotelId=state.hotelId,l=customerAcceptanceLabels(),rows=await api('/v1/platform/customer-agreement-acceptances?hotel_id='+hotelId);
 if(state.hotelId!==hotelId)return '';
 if(rows.some(a=>a.hotel_id!==hotelId))throw Error(contractBalancesLabels().scope);
 const details=({ru:{subscription:'Подписка за весь срок',combined:'Всего без нерассчитанных налогов',term:'Срок, месяцев',monthly:'Цена в месяц',tax:'Налоги',taxPending:'Не рассчитаны',waiting:'Нет согласованных предложений для подтверждения. Обратитесь к администратору FLEX.'},kg:{subscription:'Толук мөөнөт үчүн жазылуу',combined:'Эсептелбеген салыктарсыз жалпы сумма',term:'Мөөнөт, ай',monthly:'Айлык баа',tax:'Салыктар',taxPending:'Эсептелген эмес',waiting:'Ырастоо үчүн макулдашылган сунуштар жок. FLEX администраторуна кайрылыңыз.'},en:{subscription:'Subscription for full term',combined:'Total before unresolved taxes',term:'Term, months',monthly:'Monthly price',tax:'Taxes',taxPending:'Not calculated',waiting:'No internally approved offers to accept. Contact your FLEX administrator.'}})[state.lang];
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(rows.length?rows.map(a=>{
 const p=a.terms||{},sub=p.subscription_term_total,setup=p.implementation_total;
 const valid=[sub,setup].every(v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0);
 const combined=valid?(Number(sub)+Number(setup)).toFixed(2):null;
 return '<section class="panel"><h3>'+safe(packageKindLabel(p.package_kind))+' · v'+safe(a.version)+'</h3><div class="grid two">'+kv(t('period'),p.period_start+' — '+p.period_end_exclusive)+kv(details.subscription,money(sub,'KGS'))+kv(l.setup,money(setup,'KGS'))+kv(details.combined,money(combined,'KGS'))+kv(t('packageDiscount'),String(p.discount_pct)+'%')+kv(details.term,String(p.term_months??'—'))+kv(details.tax,p.tax_status==='NOT_CALCULATED'?details.taxPending:String(p.tax_status??'—'))+'</div><h4>'+safe(l.modules)+'</h4>'+customerContractModules(p.items||[])+
 (a.accepted_at?'<p>'+safe(l.accepted)+' · '+safe(date(a.accepted_at))+'</p>':'<form class="customer-acceptance-form" data-hotel-id="'+safe(hotelId)+'"><input type="hidden" name="agreement_id" value="'+safe(a.agreement_id)+'"><input type="hidden" name="terms_digest" value="'+safe(a.terms_digest)+'"><label class="check-row"><input type="checkbox" name="acknowledged" required>'+safe(l.check)+'</label><button type="submit" class="primary">'+safe(l.accept)+'</button><div role="status"></div></form>')+'</section>';
 }).join(''):empty(details.waiting))+'</section>';
}
function approvalLabels(){
 return ({ru:{title:'Внутреннее согласование',approve:'Согласовать условия',check:'Подтверждаю проверку условий; это не подпись клиента.',approved:'Согласовано внутри FLEX',plan:'План подписки',note:'Только план. Договор не подписан клиентом, подписка и платежи не активированы.',setup:'Внедрение',term:'Месяцев'},kg:{title:'Ички макулдашуу',approve:'Шарттарды макулдашуу',check:'Шарттарды текшердим; бул кардардын кол тамгасы эмес.',approved:'FLEX ичинде макулдашылды',plan:'Жазылуу планы',note:'План гана. Кардар кол койгон жок, жазылуу жана төлөмдөр иштетилген жок.',setup:'Орнотуу',term:'Ай'},en:{title:'Internal review',approve:'Approve terms internally',check:'I reviewed the terms; this is not the client’s signature.',approved:'Internally approved',plan:'Subscription plan',note:'Plan only. No client signature, subscription activation or payment.',setup:'Implementation',term:'Months'}})[state.lang];
}
function agreementApprovalForm(a,approvals){
 const l=approvalLabels(),existing=approvals.find(x=>x.agreement_id===a.id);
 if(existing)return '<p>'+safe(l.approved)+' · '+safe(date(existing.approved_at))+'</p>';
 if(a.state!=='DRAFT'||!a.source_offer_id)return '';
 return '<form class="agreement-approval-form" data-hotel-id="'+safe(a.hotel_id)+'"><input type="hidden" name="agreement_id" value="'+safe(a.id)+'"><input type="hidden" name="terms_digest" value="'+safe(a.terms_digest)+'"><label class="check-row"><input type="checkbox" name="acknowledged" required>'+safe(l.check)+'</label><button type="submit" class="outline">'+safe(l.approve)+'</button><div role="status"></div></form>';
}
function documentLabels(){
 return {
  ru:{ref:'Номер или реквизиты подписанного договора',day:'Дата подписания',save:'Сохранить подтверждение клиента',activate:'Активировать подписку в QA',active:'Подписка активирована в QA'},
  kg:{ref:'Кол коюлган келишимдин номери же реквизиттери',day:'Кол коюлган күн',save:'Кардардын ырастоосун сактоо',activate:'QA чөйрөсүндө жазылууну иштетүү',active:'Жазылуу QA чөйрөсүндө иштетилди'},
  en:{ref:'Signed contract reference',day:'Date signed',save:'Record customer acceptance',activate:'Activate QA subscription',active:'QA subscription activated'}
 }[state.lang];
}
function agreementEvidence(a, records){
 const accepted=records.acceptances.find(x=>x.agreement_id===a.id), l=documentLabels();
 if(accepted)return '<p>'+safe(customerAcceptanceLabels().accepted)+'</p>'+(accepted.document_ref?'<p>'+safe(accepted.document_ref)+' · '+safe(accepted.signed_on)+'</p>':'');
 if(!records.approvals.some(x=>x.agreement_id===a.id))return '';
 return '<form class="documented-acceptance-form" data-hotel-id="'+safe(a.hotel_id)+'">'+agreementVersionInputs(a.id,a.terms_digest)+
  '<label>'+safe(l.ref)+'<input required maxlength="180" name="document_ref"></label>'+
  '<label>'+safe(l.day)+'<input required type="date" name="signed_on"></label>'+
  '<button type="submit" class="outline">'+safe(l.save)+'</button><div role="status"></div></form>';
}
function agreementVersionInputs(id,digest){
 return '<input type="hidden" name="agreement_id" value="'+safe(id)+'"><input type="hidden" name="terms_digest" value="'+safe(digest)+'">';
}
function activationControl(plan){
 if(plan.state==='ACTIVE_SYNTHETIC')return '<p>'+safe(plan.lifecycle_state==='CANCELLED'?qaSubscriptionLabels().recorded:documentLabels().active)+' · '+safe(date(plan.activated_at))+'</p>';
 if(plan.customer_acceptance_state!=='ACCEPTED')return '';
 return '<form class="synthetic-activation-form" data-hotel-id="'+safe(plan.hotel_id)+'">'+agreementVersionInputs(plan.agreement_id,plan.terms_digest)+
  '<button type="submit" class="outline">'+safe(documentLabels().activate)+'</button><div role="status"></div></form>';
}
function subscriptionLifecycleLabels(){
 return ({ru:{ACCEPTED:'Условия подтверждены',AWAITING_CUSTOMER:'Ожидает подтверждения',NOT_STARTED:'Пробный период не начат',ACTIVE:'Пробный период',EXPIRED:'Пробный период завершён',days:'дн.',off:'Подписка не активирована'},kg:{ACCEPTED:'Шарттар ырасталды',AWAITING_CUSTOMER:'Ырастоо күтүлүүдө',NOT_STARTED:'Сыноо мөөнөтү баштала элек',ACTIVE:'Сыноо мөөнөтү',EXPIRED:'Сыноо мөөнөтү аяктады',days:'күн',off:'Жазылуу иштетиле элек'},en:{ACCEPTED:'Terms accepted',AWAITING_CUSTOMER:'Awaiting acceptance',NOT_STARTED:'Trial not started',ACTIVE:'Trial active',EXPIRED:'Trial ended',days:'days',off:'Subscription not activated'}})[state.lang];
}
function subscriptionTermLabels(){
 return ({ru:{SCHEDULED:'Подписка запланирована',CURRENT:'Действующий период подписки',EXPIRED:'Срок подписки завершён',days:'дн. до окончания'},kg:{SCHEDULED:'Жазылуу пландалды',CURRENT:'Жазылуунун учурдагы мөөнөтү',EXPIRED:'Жазылуу мөөнөтү аяктады',days:'күн калды'},en:{SCHEDULED:'Subscription scheduled',CURRENT:'Current subscription term',EXPIRED:'Subscription term ended',days:'days remaining'}})[state.lang];
}
function lifecycleLabels(){
 return ({ru:{NORMAL:'Обычный режим',GRACE:'Льготный период',GRACE_EXPIRED:'Льготный период завершён',SUSPENDED:'Приостановлена',CANCELLED:'Отменена',SUSPEND:'Приостановить',RESUME:'Восстановить',CANCEL:'Отменить',reason:'Причина операции',end:'Окончание льготы (дата не включена)',save:'Сохранить состояние',history:'История состояний',note:'Изменение состояния только в FLEX QA. Доступ к PMS и платежи не меняются.'},kg:{NORMAL:'Кадимки режим',GRACE:'Жеңилдик мөөнөтү',GRACE_EXPIRED:'Жеңилдик мөөнөтү аяктады',SUSPENDED:'Токтотулду',CANCELLED:'Жокко чыгарылды',SUSPEND:'Токтотуу',RESUME:'Калыбына келтирүү',CANCEL:'Жокко чыгаруу',reason:'Аракеттин себеби',end:'Жеңилдиктин аягы (күн кирбейт)',save:'Абалды сактоо',history:'Абалдардын тарыхы',note:'Өзгөртүү FLEX QA үчүн гана. PMS жана төлөмдөр өзгөрбөйт.'},en:{NORMAL:'Normal mode',GRACE:'Grace period',GRACE_EXPIRED:'Grace period ended',SUSPENDED:'Suspended',CANCELLED:'Cancelled',SUSPEND:'Suspend',RESUME:'Resume',CANCEL:'Cancel',reason:'Reason for action',end:'Grace end (exclusive)',save:'Save state',history:'State history',note:'FLEX QA state only. PMS access and payments are unchanged.'}})[state.lang];
}
function lifecycleActions(value){
 return new Map([['NORMAL',['GRACE','SUSPEND','CANCEL']],['GRACE',['GRACE','SUSPEND','RESUME','CANCEL']],['GRACE_EXPIRED',['GRACE','SUSPEND','RESUME','CANCEL']],['SUSPENDED',['RESUME','CANCEL']],['CANCELLED',[]]]).get(value)||[];
}
function lifecycleTomorrow(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const d=new Date(['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')+'T00:00:00Z');
 d.setUTCDate(d.getUTCDate()+1);
 return d.toISOString().slice(0,10);
}
function lifecycleInvalid(){
 return ({ru:'Проверьте допустимое действие, причину и будущую дату окончания льготы.',kg:'Уруксат берилген аракетти, себебин жана жеңилдиктин келечектеги аяктоо күнүн текшериңиз.',en:'Check the permitted action, reason and future grace end date.'})[state.lang];
}
function lifecycleControl(x){
 if(!x.activated_at||!x.lifecycle_state)return '';
 const l=lifecycleLabels(),h=x.lifecycle_history||[];
 const actions=lifecycleActions(x.lifecycle_state);
 const history=h.length?'<details><summary>'+safe(l.history)+'</summary>'+h.map(e=>'<p>'+safe(date(e.created_at))+' · '+safe(l[e.action])+' · '+safe(e.reason)+(e.grace_end_exclusive?' · '+safe(e.grace_end_exclusive):'')+'</p>').join('')+'</details>':'';
 return '<p>'+safe(l[x.lifecycle_state])+(x.grace_end_exclusive?' · '+safe(x.grace_end_exclusive):'')+'</p>'+history+(actions.length?'<form class="qa-lifecycle-form admin-form" data-agreement="'+safe(x.agreement_id)+'" data-revision="'+safe(x.lifecycle_revision)+'" data-hotel="'+safe(x.hotel_id)+'" data-lifecycle="'+safe(x.lifecycle_state)+'"><p>'+safe(l.note)+'</p><select name="action">'+actions.map(a=>'<option value="'+a+'">'+safe(l[a])+'</option>').join('')+'</select><label data-grace-field'+(actions[0]==='GRACE'?'':' hidden')+'>'+safe(l.end)+'<input type="date" name="grace_end_exclusive" min="'+safe(lifecycleTomorrow())+'"'+(actions[0]==='GRACE'?' required':' disabled')+'></label><label>'+safe(l.reason)+'<input name="reason" maxlength="500" required></label><button type="submit" class="outline">'+safe(l.save)+'</button><div role="status"></div></form>':'');
}
async function saveLifecycle(form){
 const button=form.querySelector('button'),status=form.querySelector('[role=status]'),hotel=form.dataset.hotel,agreement=form.dataset.agreement,subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&state.hotelId===hotel&&form.dataset.agreement===agreement;
 if(button.disabled||!hotel||!agreement||!current())return;
 const d=new FormData(form),action=String(d.get('action')),reason=String(d.get('reason')||'').trim(),revision=Number(form.dataset.revision),end=action==='GRACE'?String(d.get('grace_end_exclusive')||''):null;
 if(!lifecycleActions(form.dataset.lifecycle).includes(action)||!reason||reason.length>500||!Number.isInteger(revision)||revision<0||revision>2147483646||(action==='GRACE'&&(!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<lifecycleTomorrow()))){status.textContent=lifecycleInvalid();return;}
 button.disabled=true;
 try{
  const saved=await saveQaCatalogAction('qa-subscription-lifecycle',{hotel_id:hotel,agreement_id:agreement,expected_revision:revision,action,reason,grace_end_exclusive:end});
  if(!current())return;
  if(saved?.hotel_id!==hotel||saved.agreement_id!==agreement||saved.revision!==revision+1||saved.action!==action||saved.reason!==reason||saved.grace_end_exclusive!==end||saved.enforcement!=='OFF'||saved.payments_enabled!==false)throw Error(contractBalancesLabels().scope);
  await render();
 }catch(e){if(current())status.textContent=e.message;}
 finally{if(current())button.disabled=false;}
}
function subscriptionLifecycleCell(x){
 const l=subscriptionLifecycleLabels(), trial=l[x.trial_state]||l.NOT_STARTED, term=subscriptionTermLabels();
 const termText=term[x.term_state]?'<br>'+safe(term[x.term_state])+(x.term_state==='CURRENT'?' · '+safe(x.term_days_remaining)+' '+safe(term.days):''):'';
 return safe(l[x.customer_acceptance_state]||l.AWAITING_CUSTOMER)+'<br>'+safe(trial)+(x.trial_state==='ACTIVE'?' · '+safe(x.trial_days_remaining)+' '+safe(l.days):'')+(x.state==='ACTIVE_SYNTHETIC'?'':'<br>'+safe(l.off))+activationControl(x)+termText+lifecycleControl(x);
}
function subscriptionFinanceLabels(){
 return ({ru:{title:'Тестовый остаток',next:'Следующий период (проект)',pending:'Нужно подтверждение условий',newOffer:'Требуется новое предложение; продление не выполнено',creditWarning:'Есть незачтённая переплата и задолженность'},kg:{title:'Тесттик калдык',next:'Кийинки мөөнөт (долбоор)',pending:'Шарттарды ырастоо керек',newOffer:'Жаңы сунуш керек; мөөнөт узартылган жок',creditWarning:'Эсепке алынбаган ашыкча төлөм жана карыз бар'},en:{title:'Test balance',next:'Next term (proposal)',pending:'Terms acceptance required',newOffer:'New offer required; renewal not executed',creditWarning:'Unapplied credit and outstanding balance coexist'}})[state.lang];
}
function subscriptionFinanceCell(x){
 const l=subscriptionFinanceLabels(),m=simulationLabels(),f=x.test_finance;
 if(!f)return safe(l.pending);
 return safe(m.debt)+': '+money(f.outstanding,'KGS')+'<br>'+safe(m.credit)+': '+money(f.credit,'KGS')+(f.unapplied_credit_with_debt?'<br>'+safe(l.creditWarning):'');
}
function subscriptionRenewalCell(x){
 const l=subscriptionFinanceLabels(),r=x.renewal_preview;
 const prepare=({ru:'Подготовить продление / изменить тариф',kg:'Узартууну даярдоо / тарифти өзгөртүү',en:'Prepare renewal / change tariff'})[state.lang];
 if(!r)return '—';
 const messages=({ru:{reserved:'Этот период пересекается с уже активированной подпиской. Проверьте действующие договоры.',early:'До начала нового периода более года. Оформление пока недоступно.',gap:'Перерыв между договорами, дней: '},kg:{reserved:'Бул мөөнөт мурда активдештирилген жазылуу менен дал келет. Учурдагы келишимдерди текшериңиз.',early:'Жаңы мөөнөт башталганга бир жылдан ашык убакыт бар. Азырынча тариздөө мүмкүн эмес.',gap:'Келишимдердин ортосундагы тыныгуу, күн: '},en:{reserved:'This term overlaps an existing activation. Review the existing agreements.',early:'The new term starts more than a year from now. Proposal creation is not yet available.',gap:'Gap between terms, days: '}})[state.lang];
 const period=safe(r.period_start)+' — '+safe(r.period_end_exclusive);
 if(r.state==='TERM_ALREADY_RESERVED')return period+'<br>'+safe(messages.reserved);
 if(r.state==='TOO_EARLY')return period+'<br>'+safe(messages.early);
 const context={hotel_id:x.hotel_id,package_kind:x.package_kind,period_start:r.period_start,term_months:r.term_months,skus:(x.sku_snapshot||[]).filter(v=>v.sku!=='BASE_PMS'&&v.included_in_package!==true).map(v=>v.sku)};
 return period+(r.gap_days>0?'<br>'+safe(messages.gap)+safe(r.gap_days):'')+'<br>'+safe(l.newOffer)+'<br><button class="outline" type="button" data-renewal-plan="'+safe(JSON.stringify(context))+'">'+safe(prepare)+'</button>';
}
function prepareRenewalOffer(button){
 const form=document.getElementById('hotel-commercial-offer');
 if(!form)return;
 const plan=JSON.parse(button.dataset.renewalPlan);
 if(plan.hotel_id!==state.hotelId)return;
 const e=form.elements,context=form.querySelector('.renewal-context');
 const labels=({ru:{ready:'Проект продления: проверьте новый тариф, модули и цену. Прежняя скидка и внедрение не переносятся.',missing:'Модули отсутствуют в текущем каталоге: '},kg:{ready:'Узартуу долбоору: жаңы тарифти, модулдарды жана бааны текшериңиз. Мурунку арзандатуу жана орнотуу көчүрүлбөйт.',missing:'Учурдагы каталогдо жок модулдар: '},en:{ready:'Renewal proposal: review current tariff, modules and price. Previous discount and implementation fee are not carried forward.',missing:'Modules unavailable in current catalog: '}})[state.lang];
 form.dataset.renewalPrepared='true';
 e.package_kind.value=plan.package_kind;
 e.period_start.value=plan.period_start;
 e.term_months.value=String(plan.term_months);
 e.discount_pct.value='0';e.custom_monthly_price.value='';
 for(const name of ['standard_term_discount','launch_offer','include_implementation'])e[name].checked=false;
 const extras=[...form.querySelectorAll('input[name="extras"]')];
 for(const input of extras)input.checked=plan.skus.includes(input.value);
 refreshCommercialExtras(form);
 const missing=plan.skus.filter(sku=>!extras.some(input=>input.value===sku));
 context.textContent=labels.ready+(missing.length?' '+labels.missing+missing.join(', '):'');
 form.scrollIntoView({block:'center',behavior:'smooth'});
 e.package_kind.focus({preventScroll:true});
}
function subscriptionModuleCell(x){
 const l=({ru:{title:'Модули по договору',included:'В составе тарифа',extra:'Дополнительные',next:'Для подключения или отключения выберите новые условия при продлении. Данные PMS сохраняются.'},kg:{title:'Келишимдеги модулдар',included:'Тарифке кирет',extra:'Кошумча',next:'Кошуу же өчүрүү үчүн узартууда жаңы шарттарды тандаңыз. PMS маалыматтары сакталат.'},en:{title:'Contract modules',included:'Included in tariff',extra:'Add-ons',next:'Select new terms on renewal to add or remove modules. PMS data is preserved.'}})[state.lang];
 const items=x.sku_snapshot||[],included=items.filter(m=>m.sku==='BASE_PMS'||m.included_in_package===true),extras=items.filter(m=>m.sku!=='BASE_PMS'&&m.included_in_package!==true);
 const line=(label,rows)=>'<p>'+safe(label)+': '+safe(rows.map(m=>commercialModuleLabel(m.sku)).join(', ')||'—')+'</p>';
 return '<details><summary>'+safe(l.title)+' ('+safe(items.length)+')</summary>'+line(l.included,included)+line(l.extra,extras)+'<p>'+safe(l.next)+'</p></details>';
}
function qaSubscriptionLabels(){
 return ({ru:{title:'Подписки FLEX · QA',note:'Состояния и сроки получены из сохранённых договоров. Реальная подписка и доступ к PMS управляются отдельно.',current:'Текущий период',next:'Следующий период',previous:'Последний завершённый период',none:'Нет текущего периода QA',pending:'Ожидают активации',awaiting:'Ожидают подтверждения условий',recorded:'Активация ранее зафиксирована',cancelled:'Отменённые периоды',balance:'Остаток по тестовым операциям',real:'Реальная подписка (не QA)',plan:'Договоры и управление подписками',planNote:'Зафиксированные договоры и состояния QA. Активация и изменение состояния не включают реальные платежи или доступ к PMS.',manage:'Управление состоянием',unavailable:'Состояние QA недоступно. Повторите загрузку.'},kg:{title:'FLEX жазылуулары · QA',note:'Абалдар жана мөөнөттөр сакталган келишимдерден алынат. Чыныгы жазылуу жана PMS укуктары өзүнчө башкарылат.',current:'Учурдагы мөөнөт',next:'Кийинки мөөнөт',previous:'Акыркы аяктаган мөөнөт',none:'Учурдагы QA мөөнөтү жок',pending:'Активдештирүүнү күтөт',awaiting:'Шарттарды ырастоону күтөт',recorded:'Активдештирүү мурда катталган',cancelled:'Жокко чыгарылган мөөнөттөр',balance:'Тесттик операциялардын калдыгы',real:'Чыныгы жазылуу (QA эмес)',plan:'Келишимдер жана жазылууларды башкаруу',planNote:'Катталган келишимдер жана QA абалдары. Активдештирүү чыныгы төлөмдөрдү же PMS укуктарын иштетпейт.',manage:'Абалды башкаруу',unavailable:'QA абалы жеткиликсиз. Кайра жүктөңүз.'},en:{title:'FLEX subscriptions · QA',note:'States and dates come from stored agreements. Real subscriptions and PMS entitlements are managed separately.',current:'Current term',next:'Next term',previous:'Last completed term',none:'No current QA term',pending:'Awaiting activation',awaiting:'Awaiting terms acceptance',recorded:'Activation previously recorded',cancelled:'Cancelled terms',balance:'Test settlement balance',real:'Real subscription (not QA)',plan:'Agreements and subscription management',planNote:'Stored agreements and QA states. Activation and lifecycle changes do not enable real payments or PMS access.',manage:'Manage state',unavailable:'QA state unavailable. Reload to retry.'}})[state.lang];
}
function qaSubscriptionSummary(rows){
 if(!Array.isArray(rows)||rows.some(x=>x.hotel_id!==state.hotelId))throw Error(contractBalancesLabels().scope);
 const l=qaSubscriptionLabels(),life=lifecycleLabels(),terms=subscriptionTermLabels();
 const activated=rows.filter(x=>x.activated_at&&x.lifecycle_state!=='CANCELLED');
 const current=activated.filter(x=>x.term_state==='CURRENT').sort((a,b)=>String(b.period_start).localeCompare(String(a.period_start)));
 const next=activated.filter(x=>x.term_state==='SCHEDULED').sort((a,b)=>String(a.period_start).localeCompare(String(b.period_start)));
 const previous=activated.filter(x=>x.term_state==='EXPIRED').sort((a,b)=>String(b.period_end_exclusive).localeCompare(String(a.period_end_exclusive)));
 const card=(label,x)=>'<div class="metric"><small>'+safe(label)+'</small><strong>'+safe(packageKindLabel(x.package_kind))+' · v'+safe(x.version)+'</strong><p>'+safe(terms[x.term_state]||x.term_state)+' · '+safe(life[x.lifecycle_state]||x.lifecycle_state)+'</p><p>'+safe(x.period_start)+' — '+safe(x.period_end_exclusive)+'</p>'+(x.test_finance?'<p>'+safe(l.balance)+': '+money(x.test_finance.outstanding,'KGS')+'</p>':'')+'<button type="button" class="outline" data-workflow-plan="'+safe(x.agreement_id)+'">'+safe(l.manage)+'</button></div>';
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+'<div class="grid two">'+(current.map(x=>card(l.current,x)).join('')||kv(l.current,l.none))+(next.length?card(l.next,next[0]):'')+(!current.length&&previous.length?card(l.previous,previous[0]):'')+kv(l.pending,rows.filter(x=>!x.activated_at&&x.customer_acceptance_state==='ACCEPTED').length)+kv(l.awaiting,rows.filter(x=>!x.activated_at&&x.customer_acceptance_state!=='ACCEPTED').length)+kv(l.cancelled,rows.filter(x=>x.lifecycle_state==='CANCELLED').length)+'</div></section>';
}
async function subscriptionPlanPanel(knownRows=null){
 const hotel=state.hotelId,l=approvalLabels(),q=qaSubscriptionLabels(),rows=knownRows||await api('/v1/platform/subscription-plans?hotel_id='+hotel);
 if(state.hotelId!==hotel)return '';
 if(!Array.isArray(rows)||rows.some(x=>x.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 return '<section class="panel subscription-plan-panel"><h2>'+safe(l.plan)+'</h2>'+info(q.planNote,'info')+(rows.length?table([t('packageType'),t('skuVersion'),l.term,t('period'),t('total'),l.setup,t('status'),subscriptionFinanceLabels().title,subscriptionFinanceLabels().next],rows.map(x=>'<tr data-plan-agreement="'+safe(x.agreement_id)+'" data-plan-state="'+safe(x.state)+'" data-subscription-activated="'+safe(x.subscription_activated)+'"><td>'+safe(packageKindLabel(x.package_kind))+subscriptionModuleCell(x)+'</td><td>v'+safe(x.version)+'</td><td>'+safe(x.term_months)+'</td><td>'+safe(x.period_start)+' — '+safe(x.period_end_exclusive)+'</td><td>'+money(x.subscription_term_total,'KGS')+'</td><td>'+money(x.implementation_total,'KGS')+'</td><td>'+subscriptionLifecycleCell(x)+'</td><td>'+subscriptionFinanceCell(x)+'</td><td>'+subscriptionRenewalCell(x)+'</td></tr>')):empty(t('noData')))+'</section>';
}
function invoiceDocumentLabels(){
 return ({ru:{download:'Скачать предварительный счёт',title:'ПРЕДВАРИТЕЛЬНЫЙ СЧЁТ · QA',warning:'Не является счётом к оплате или фискальным документом. Налоги не рассчитаны. Не оплачивать.',reference:'Идентификатор документа',agreement:'Версия договора',modules:'Модули по зафиксированному предложению',monthly:'Цена модуля в месяц до скидки',subscription:'Подписка за период',implementation:'Внедрение',digest:'Контрольная сумма условий',currency:'Валюта',hotel:'ID гостиницы',created:'Создан',error:'Предварительный счёт недоступен или не соответствует условиям.'},kg:{download:'Алдын ала эсепти жүктөө',title:'АЛДЫН АЛА ЭСЕП · QA',warning:'Бул төлөнүүчү эсеп же фискалдык документ эмес. Салыктар эсептелген жок. Төлөбөңүз.',reference:'Документтин ID',agreement:'Келишимдин версиясы',modules:'Бекитилген сунуштагы модулдар',monthly:'Арзандатууга чейинки айлык баа',subscription:'Мөөнөт үчүн жазылуу',implementation:'Орнотуу',digest:'Шарттардын текшерүү суммасы',currency:'Валюта',hotel:'Мейманкананын ID',created:'Түзүлгөн',error:'Алдын ала эсеп жеткиликсиз же шарттарга туура келбейт.'},en:{download:'Download invoice preview',title:'INVOICE PREVIEW · QA',warning:'Not payable and not a fiscal document. Taxes not calculated. Do not pay.',reference:'Document ID',agreement:'Agreement version',modules:'Modules from immutable offer',monthly:'Monthly module price before discount',subscription:'Subscription term',implementation:'Implementation',digest:'Terms digest',currency:'Currency',hotel:'Hotel ID',created:'Created',error:'Invoice preview unavailable or inconsistent with terms.'}})[state.lang];
}
function documentDownloadScope(button,hotel,id,attribute){
 const principal=state.me,subject=principal?.subject_id,view=state.view,selectedHotel=state.hotelId,tab=state.hotelTab,serial=state.serial,lang=state.lang,previewHotel=button.dataset.previewHotel;
 const role=principal?.role,ownerAllowed=()=>attribute==='invoicePreview'&&role==='HOTEL_OWNER'&&state.hotelId===hotel&&Array.isArray(state.me?.hotels)&&state.me.hotels.includes(hotel);
 if(!(role==='SUPER_ADMIN'||ownerAllowed())||typeof subject!=='string'||!subject.trim()||!hotel||!id||!button.isConnected||button.disabled)return null;
 return ()=>button.isConnected&&state.me===principal&&state.me?.role===role&&(role==='SUPER_ADMIN'||ownerAllowed())&&state.me?.subject_id===subject&&state.view===view&&state.hotelId===selectedHotel&&state.hotelTab===tab&&state.serial===serial&&state.lang===lang&&button.dataset[attribute]===id&&button.dataset.previewHotel===previewHotel;
}
async function downloadInvoicePreview(button){
 const hotel=button.dataset.previewHotel||state.hotelId,id=button.dataset.invoicePreview,l=invoiceDocumentLabels();
 const current=documentDownloadScope(button,hotel,id,'invoicePreview');if(!current)return;
 button.disabled=true;
 try{
  const owner=state.me.role==='HOTEL_OWNER';
  const r=await api((owner?'/v1/platform/customer-invoice-previews':'/v1/platform/agreement-drafts')+'?hotel_id='+hotel);
  if(!current())return;
  if(owner&&(r.hotel_id!==hotel||r.payments_enabled!==false||r.invoice_issuance_enabled!==false))throw Error(l.error);
  const p=r.previews.find(x=>x.id===id&&x.hotel_id===hotel&&x.status==='NON_ISSUABLE');
  const a=p&&r.agreements.find(x=>x.id===p.agreement_version_id&&x.hotel_id===hotel&&x.terms_digest===p.quote_sha256);
  if(!a||!a.terms||a.terms.currency!=='KGS'||p.currency!=='KGS')throw Error(l.error);
  const terms=a.terms,lang=state.lang;
  const row=(label,value)=>'<tr><th>'+safe(label)+'</th><td>'+safe(value)+'</td></tr>';
  const amount=value=>String(value)+' KGS';
  const content='<!doctype html><html lang="'+safe(lang==='kg'?'ky':lang)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(l.title)+'</title><style>body{font:15px system-ui,sans-serif;color:#14213d;max-width:800px;margin:40px auto;padding:24px}h1{font-size:24px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{text-align:left;border-bottom:1px solid #ddd;padding:10px;overflow-wrap:anywhere}.warning{background:#fff2d0;border:1px solid #b58a25;padding:14px;font-weight:bold}.total{font-size:22px;font-weight:bold}@media print{body{margin:0;padding:0}}</style></head><body><header><strong>MARINA SMART FLEX</strong><h1>'+safe(l.title)+'</h1></header><p class="warning">'+safe(l.warning)+'</p><table>'+row(l.reference,p.id)+row(l.hotel,hotel)+row(l.agreement,'v'+a.version)+row(t('packageType'),terms.package_kind)+row(t('period'),p.period_start+' — '+p.period_end)+row(l.created,p.created_at)+row(l.currency,p.currency)+'</table><h2>'+safe(l.modules)+'</h2><table><thead><tr><th>'+safe(t('sku'))+'</th><th>'+safe(l.monthly)+'</th></tr></thead><tbody>'+(terms.items||[]).map(x=>row(x.sku,amount(x.monthly_price))).join('')+'</tbody></table><table>'+row(t('packageDiscount'),String(terms.discount_pct)+'%')+row(l.subscription,amount(terms.subscription_term_total))+row(l.implementation,amount(terms.implementation_total))+'</table><p class="total">'+safe(t('total'))+': '+safe(amount(p.amount_before_unresolved_taxes))+'</p><p>'+safe(l.digest)+': '+safe(p.quote_sha256)+'</p><p class="warning">'+safe(l.warning)+'</p></body></html>';
  if(!current())return;
  const url=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='FLEX-QA-invoice-preview-'+p.id+'.html';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){if(current())main.insertAdjacentHTML('afterbegin',info(e.message,'error'));}
 finally{if(current())button.disabled=false;}
}
function agreementDocumentLabels(){
 return ({ru:{download:'Скачать условия договора',title:'УСЛОВИЯ ДОГОВОРА · QA',warning:'Документ содержит зафиксированные коммерческие условия. Не является подписанным договором, счётом к оплате или фискальным документом.',reference:'ID договора',hotel:'Гостиница',offer:'ID предложения',version:'Версия договора',policy:'Версия коммерческой политики',term:'Срок, месяцев',start:'Начало периода',end:'Окончание (дата не включена)',modules:'Состав тарифа',included:'В составе пакета',extra:'Дополнительный модуль',price:'Цена до скидки, сом/мес.',subscription:'Подписка за период',implementation:'Внедрение',total:'Итого до налогов',tax:'Налоги не рассчитаны',review:'Внутреннее согласование',acceptance:'Подтверждение условий',recorded:'Зафиксировано',missing:'Не зафиксировано',evidence:'Реквизиты внешнего документа',date:'Дата подписания по предоставленным сведениям',digest:'Контрольная сумма условий',note:'Подпись и юридическая действительность внешнего документа системой не проверены.',error:'Не удалось получить точную версию договора.'},kg:{download:'Келишим шарттарын жүктөө',title:'КЕЛИШИМ ШАРТТАРЫ · QA',warning:'Бул документте бекитилген коммерциялык шарттар көрсөтүлөт. Кол коюлган келишим, төлөнүүчү эсеп же фискалдык документ эмес.',reference:'Келишимдин ID',hotel:'Мейманкана',offer:'Сунуштун ID',version:'Келишимдин версиясы',policy:'Коммерциялык саясаттын версиясы',term:'Мөөнөт, ай',start:'Мөөнөттүн башталышы',end:'Аяктоо (күн кирбейт)',modules:'Тарифтин курамы',included:'Пакетке кирет',extra:'Кошумча модуль',price:'Арзандатууга чейинки айлык баа, сом',subscription:'Мөөнөт үчүн жазылуу',implementation:'Орнотуу',total:'Салыкка чейинки жалпы сумма',tax:'Салыктар эсептелген жок',review:'Ички макулдашуу',acceptance:'Шарттарды ырастоо',recorded:'Катталды',missing:'Катталган жок',evidence:'Тышкы документтин реквизиттери',date:'Берилген маалымат боюнча кол коюлган күн',digest:'Шарттардын текшерүү суммасы',note:'Система тышкы документтин кол тамгасын жана юридикалык күчүн текшерген жок.',error:'Келишимдин так версиясын алуу мүмкүн болгон жок.'},en:{download:'Download agreement terms',title:'AGREEMENT TERMS · QA',warning:'This document reproduces stored commercial terms. It is not a signed agreement, payable invoice or fiscal document.',reference:'Agreement ID',hotel:'Hotel',offer:'Offer ID',version:'Agreement version',policy:'Commercial policy version',term:'Term, months',start:'Period start',end:'Exclusive period end',modules:'Tariff composition',included:'Included in package',extra:'Add-on module',price:'Monthly price before discount, KGS',subscription:'Subscription term',implementation:'Implementation',total:'Total before tax',tax:'Taxes not calculated',review:'Internal review',acceptance:'Terms acceptance',recorded:'Recorded',missing:'Not recorded',evidence:'External document reference',date:'Signing date as reported',digest:'Terms digest',note:'The system has not verified the signature or legal validity of the external document.',error:'Unable to retrieve the exact agreement version.'}})[state.lang];
}
function agreementDocumentHtml(a,r,hotel,l){
 const terms=a.terms;
 if(!terms||terms.currency!=='KGS'||terms.hotel_id!==hotel||!Array.isArray(terms.items)||!/^\d{4}-\d{2}-\d{2}$/.test(terms.period_start)||!/^\d{4}-\d{2}-\d{2}$/.test(terms.period_end_exclusive))throw Error(l.error);
 const amount=v=>{
  const raw=String(v);
  if(!/^(?:0|[1-9][0-9]*)(?:[.][0-9]{1,2})?$/.test(raw))throw Error(l.error);
  const [whole,fraction='']=raw.split('.');
  return BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
 };
 const display=n=>String(n/100n)+'.'+String(n%100n).padStart(2,'0')+' KGS';
 const sub=amount(terms.subscription_term_total),setup=amount(terms.implementation_total);
 const approval=(r.approvals||[]).find(x=>x.agreement_id===a.id&&x.hotel_id===hotel&&x.terms_digest===a.terms_digest);
 const acceptance=(r.acceptances||[]).find(x=>x.agreement_id===a.id&&x.hotel_id===hotel&&x.terms_digest===a.terms_digest);
 const row=(label,value)=>'<tr><th>'+safe(label)+'</th><td>'+safe(value)+'</td></tr>';
 const items=terms.items.map(m=>'<tr><td>'+safe(m.sku)+'</td><td>'+safe(m.sku==='BASE_PMS'||m.included_in_package===true?l.included:l.extra)+'</td><td>'+safe(display(amount(m.monthly_price)))+'</td></tr>').join('');
 const lang=state.lang==='kg'?'ky':state.lang;
 return '<!doctype html><html lang="'+safe(lang)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(l.title)+'</title><style>body{font:15px system-ui,sans-serif;color:#14213d;max-width:800px;margin:32px auto;padding:24px}h1{font-size:24px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{text-align:left;border-bottom:1px solid #ddd;padding:10px;overflow-wrap:anywhere}.warning{background:#fff2d0;border:1px solid #b58a25;padding:14px;font-weight:bold}@media print{body{margin:0;padding:0}tr{break-inside:avoid}}</style></head><body><header><strong>MARINA SMART FLEX</strong><h1>'+safe(l.title)+'</h1></header><p class="warning">'+safe(l.warning)+'</p><table>'+row(l.reference,a.id)+row(l.hotel,hotel)+row(l.offer,a.source_offer_id)+row(l.version,a.version)+row(l.policy,terms.policy_version)+row(t('packageType'),terms.package_kind)+row(l.term,terms.term_months)+row(l.start,terms.period_start)+row(l.end,terms.period_end_exclusive)+'</table><h2>'+safe(l.modules)+'</h2><table><thead><tr><th>'+safe(t('sku'))+'</th><th>'+safe(t('status'))+'</th><th>'+safe(l.price)+'</th></tr></thead><tbody>'+items+'</tbody></table><table>'+row(t('packageDiscount'),String(terms.discount_pct)+'%')+row(l.subscription,display(sub))+row(l.implementation,display(setup))+row(l.total,display(sub+setup))+'</table><p>'+safe(l.tax)+'</p><table>'+row(l.review,approval?l.recorded+' · '+String(approval.approved_at):l.missing)+row(l.acceptance,acceptance?l.recorded+' · '+String(acceptance.accepted_at):l.missing)+(acceptance?.document_ref?row(l.evidence,acceptance.document_ref)+row(l.date,acceptance.signed_on):'')+row(l.digest,a.terms_digest)+'</table><p>'+safe(l.note)+'</p></body></html>';
}
async function downloadAgreementTerms(button){
 const hotel=state.hotelId,id=button.dataset.agreementDocument,l=agreementDocumentLabels();
 const current=documentDownloadScope(button,hotel,id,'agreementDocument');if(!current)return;
 button.disabled=true;
 try{
  const r=await api('/v1/platform/agreement-drafts?hotel_id='+hotel);
  if(!current())return;
  const a=r.agreements.find(x=>x.id===id&&x.hotel_id===hotel&&x.source_offer_id&&x.state==='DRAFT');
  if(!a||a.terms?.source_offer_id!==a.source_offer_id||! /^[0-9a-f]{64}$/.test(a.terms_digest))throw Error(l.error);
  const content=agreementDocumentHtml(a,r,hotel,l);
  if(!current())return;
  const url=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='FLEX-QA-agreement-'+a.id+'.html';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){if(current())main.insertAdjacentHTML('afterbegin',info(e.message,'error'));}
 finally{if(current())button.disabled=false;}
}
async function agreementPanel(){
 const l=customerLabels(),id=state.hotelId;
 const [r,offers]=await Promise.all([api('/v1/platform/agreement-drafts?hotel_id='+id),api('/v1/platform/tariff-packages?hotel_id='+id)]);
 if(state.hotelId!==id)return '';
 if([offers,r.agreements,r.approvals||[],r.acceptances||[],r.previews||[]].some(rows=>!Array.isArray(rows)||rows.some(x=>x.hotel_id!==id)))throw Error(contractBalancesLabels().scope);
 const usable=offers.filter(x=>x.commercial_policy_version&&x.term_months&&!r.agreements.some(a=>a.source_offer_id===x.id));
 const selectedOffer=state.agreementOffer?.hotelId===state.hotelId?state.agreementOffer.id:null;
 const agreements=selectedOffer?r.agreements.filter(a=>a.source_offer_id===selectedOffer):r.agreements;
 const existingAgreement=selectedOffer&&agreements.length>0;
 const selectedUsable=selectedOffer?usable.filter(x=>x.id===selectedOffer):usable;
 const w=hotelWorkflowLabels();
 const previews=selectedOffer?r.previews.filter(p=>agreements.some(a=>a.id===p.agreement_version_id)):r.previews;
 return '<section class="panel agreement-panel"><h2>'+safe(l.agreements)+'</h2>'+info(l.note,'info')+
 (selectedOffer?'<div class="formbar"><button type="button" data-open-agreements class="outline">'+safe(w.openAll)+'</button></div>':'')+
 (selectedOffer&&!existingAgreement&&!selectedUsable.length?info(w.noOffer,'error'):'')+
 (selectedUsable.length&&!existingAgreement?'<form id="agreement-draft-form" class="admin-form" data-hotel-id="'+safe(id)+'"><label>'+safe(l.offer)+'<select name="offer_id">'+selectedUsable.map(x=>'<option value="'+safe(x.id)+'"'+(x.id===selectedOffer?' selected':'')+'>'+safe(packageKindLabel(x.package_kind))+' · v'+safe(x.version)+' · '+money(x.subscription_term_total,'KGS')+'</option>').join('')+'</select></label><button type="submit" class="primary">'+safe(l.draft)+'</button><div role="status" aria-live="polite"></div></form>':'')+
 (agreements.length?table([t('skuVersion'),t('packageType'),t('status'),t('total'),t('actions')],agreements.map(a=>'<tr><td>'+safe(a.version)+'</td><td>'+safe(packageKindLabel(a.terms?.package_kind))+'</td><td>'+safe(commercialStatusLabel(a.state))+agreementApprovalForm(a,r.approvals||[])+agreementEvidence(a,r)+'</td><td>'+money(a.terms?.subscription_term_total||0,'KGS')+'</td><td>'+(a.state==='DRAFT'&&a.source_offer_id&&!r.previews.some(p=>p.agreement_version_id===a.id)?'<form class="invoice-preview-form" data-hotel-id="'+safe(a.hotel_id)+'"><input type="hidden" name="agreement_id" value="'+safe(a.id)+'"><button type="submit" class="outline">'+safe(l.preview)+'</button><div role="status"></div></form>':'—')+'</td></tr>')):empty(t('noData')))+
 (agreements.some(a=>a.state==='DRAFT'&&a.source_offer_id)?'<div class="agreement-downloads"><h3>'+safe(agreementDocumentLabels().title)+'</h3>'+agreements.filter(a=>a.state==='DRAFT'&&a.source_offer_id).map(a=>'<div class="agreement-download-row"><span>'+safe(packageKindLabel(a.terms?.package_kind))+' · v'+safe(a.version)+'</span><button class="outline" type="button" data-agreement-document="'+safe(a.id)+'">'+safe(agreementDocumentLabels().download)+'</button></div>').join('')+'</div>':'')+
 '<h3>'+safe(l.previews)+'</h3>'+(previews.length?table([t('period'),t('total'),t('status'),t('actions')],previews.map(x=>'<tr><td>'+safe(x.period_start)+' — '+safe(x.period_end)+'</td><td>'+money(x.amount_before_unresolved_taxes,'KGS')+'</td><td>'+safe(commercialStatusLabel(x.status))+'</td><td><button class="outline" type="button" data-invoice-preview="'+safe(x.id)+'">'+safe(invoiceDocumentLabels().download)+'</button></td></tr>')):empty(t('noData')))+'</section>';
}
async function submitCustomerOperation(form,kind){
 const button=form.querySelector('button[type=submit]'),status=form.querySelector('[role=status]');
 if(button.disabled)return;
 const hotelId=form.dataset.hotelId,role=kind==='customer-agreement-acceptances'?'HOTEL_OWNER':'SUPER_ADMIN',subject=state.me?.subject_id;
 const current=()=>form.isConnected&&hotelId&&hotelId===state.hotelId&&state.me?.role===role&&!!subject&&state.me?.subject_id===subject;
 if(!current()){status.textContent=contractBalancesLabels().scope;return;}
 const d=new FormData(form),ack=['agreement-internal-approvals','customer-agreement-acceptances'].includes(kind);
 if(ack&&!d.has('acknowledged')){status.textContent=contractBalancesLabels().scope;return;}
 button.disabled=true;
 try{
  const payload={...Object.fromEntries(d),hotel_id:hotelId};
  if(kind==='customer-profile')payload.expected_version=Number(payload.expected_version);
  if(ack)payload.acknowledged=true;
  const result=await saveQaCatalogAction(kind,payload);
  if(!current())return;
  if(result?.hotel_id!==hotelId||result.payments_enabled===true||result.payouts_enabled===true)throw Error(contractBalancesLabels().scope);
  if(['agreement-internal-approvals','customer-agreement-acceptances','documented-acceptances','synthetic-activations'].includes(kind)&&result.agreement_id!==payload.agreement_id)throw Error(contractBalancesLabels().scope);
  if(['agreement-internal-approvals','customer-agreement-acceptances','documented-acceptances','synthetic-activations'].includes(kind)&&(!/^[a-f0-9]{64}$/.test(payload.terms_digest)||result.terms_digest!==payload.terms_digest))throw Error(contractBalancesLabels().scope);
  if(kind==='agreement-drafts'&&(!result.id||result.source_offer_id!==payload.offer_id||result.terms?.source_offer_id!==payload.offer_id||result.terms?.hotel_id!==hotelId||result.state!=='DRAFT'||!/^[a-f0-9]{64}$/.test(result.terms_digest)))throw Error(contractBalancesLabels().scope);
  if(kind==='documented-acceptances'&&(result.signed_on!==payload.signed_on||result.document_ref!==String(payload.document_ref).trim()||result.payments_enabled!==false))throw Error(contractBalancesLabels().scope);
  if(ack&&result.state!==(kind==='customer-agreement-acceptances'?'CUSTOMER_ACCEPTED':'INTERNALLY_APPROVED'))throw Error(contractBalancesLabels().scope);
  if(kind==='invoice-previews'&&(result.agreement_version_id!==payload.agreement_id||result.status!=='NON_ISSUABLE'||result.currency!=='KGS'))throw Error(contractBalancesLabels().scope);
  if(ack&&(result.subscription_activated!==false||result.client_signed!==false||result.payments_enabled!==false))throw Error(contractBalancesLabels().scope);
  if(kind==='synthetic-activations'&&(result.state!=='ACTIVE_SYNTHETIC'||result.payments_enabled!==false))throw Error(contractBalancesLabels().scope);
  await render();
  if(kind==='customer-profile'&&state.hotelId===hotelId&&state.me?.role===role&&state.me?.subject_id===subject){const saved=main.querySelector('#customer-profile-form [role=status]');if(saved)saved.textContent=({ru:'Контакты сохранены',kg:'Байланыштар сакталды',en:'Contacts saved'})[state.lang]||'Contacts saved';}
 }catch(e){if(current())status.textContent=e.message;}finally{if(current())button.disabled=false;}
}

function simulationLabels(){
 return ({ru:{title:'Тестовый расчёт оплат',note:'Только симуляция. Не создаёт реальные счета, платежи или подписки. Налоги не рассчитаны.',first:'Первая тестовая оплата',second:'Вторая тестовая оплата',refund:'Тестовый возврат',source:'Исходная оплата',run:'Рассчитать',cash:'Тестовые поступления',applied:'Зачтено',debt:'Задолженность',credit:'Переплата',diff:'Расхождение',kind:'Операция',amount:'Сумма',payment:'Оплата',reversal:'Возврат'},kg:{title:'Тесттик төлөм эсептөөсү',note:'Симуляция гана. Чыныгы эсеп, төлөм же жазылуу түзүлбөйт. Салыктар эсептелген жок.',first:'Биринчи тесттик төлөм',second:'Экинчи тесттик төлөм',refund:'Тесттик кайтаруу',source:'Баштапкы төлөм',run:'Эсептөө',cash:'Тесттик түшүм',applied:'Эсепке алынган',debt:'Карыз',credit:'Ашыкча төлөм',diff:'Айырма',kind:'Операция',amount:'Сумма',payment:'Төлөм',reversal:'Кайтаруу'},en:{title:'Test payment simulation',note:'Simulation only. No real invoices, payments or subscriptions. Taxes not calculated.',first:'First test payment',second:'Second test payment',refund:'Test refund',source:'Original payment',run:'Calculate',cash:'Simulated cash',applied:'Applied',debt:'Outstanding',credit:'Credit',diff:'Discrepancy',kind:'Operation',amount:'Amount',payment:'Payment',reversal:'Refund'}})[state.lang];
}
async function financeSimulationPanel(){
 const hotel=state.hotelId,l=simulationLabels(),r=await api('/v1/platform/agreement-drafts?hotel_id='+hotel);
 if(state.hotelId!==hotel)return '';
 if(r.agreements.some(a=>a.hotel_id!==hotel)||(r.acceptances||[]).some(a=>a.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 const ids=new Set((r.acceptances||[]).map(x=>x.agreement_id));
 const agreements=r.agreements.filter(a=>ids.has(a.id));
 const amount=(name,label)=>'<label>'+safe(label)+'<input name="'+name+'" inputmode="decimal" value="0" pattern="[0-9]+([.][0-9]{1,2})?" maxlength="15" required></label>';
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(agreements.length?'<form id="finance-simulation-form" data-hotel="'+safe(hotel)+'" class="admin-form"><label>'+safe(customerLabels().agreements)+'<select name="agreement_id">'+agreements.map(a=>'<option value="'+safe(a.id)+'">'+safe(packageKindLabel(a.terms?.package_kind))+' · v'+safe(a.version)+' · '+money(a.terms?.subscription_term_total,'KGS')+'</option>').join('')+'</select></label>'+amount('first',l.first)+amount('second',l.second)+amount('refund',l.refund)+'<label>'+safe(l.source)+'<select name="payment_id"><option value="p1">'+safe(l.first)+'</option><option value="p2">'+safe(l.second)+'</option></select></label><button class="primary" type="submit">'+safe(l.run)+'</button><div role="status"></div><div class="simulation-result"></div></form>':empty(t('noData')))+'</section>';
}
async function submitFinanceSimulation(form){
 const hotel=form.dataset.hotel,subject=state.me?.subject_id,l=simulationLabels(),d=new FormData(form),status=form.querySelector('[role=status]'),result=form.querySelector('.simulation-result'),button=form.querySelector('button[type=submit]');
 const current=()=>form.isConnected&&state.hotelId===hotel&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 if(button.disabled||!hotel||!subject||!current())return;
 const fields=['agreement_id','first','second','refund','payment_id'];
 const scenarioCurrent=()=>{const live=new FormData(form);return fields.every(k=>live.get(k)===d.get(k));};
 button.disabled=true;status.textContent='';result.innerHTML='';
 try{
  const events=[];
  for(const [name,id] of [['first','p1'],['second','p2']])if(Number(d.get(name))!==0)events.push({kind:'PAYMENT',event_id:id,amount:d.get(name)});
  if(Number(d.get('refund'))!==0)events.push({kind:'REFUND',event_id:'r1',amount:d.get('refund'),payment_id:d.get('payment_id')});
  const r=await saveQaCatalogAction('finance-simulation',{hotel_id:hotel,agreement_id:d.get('agreement_id'),events});
  if(!current()||!scenarioCurrent())return;
  if(r?.hotel_id!==hotel||r.agreement_id!==d.get('agreement_id')||r.mode!=='SYNTHETIC_ONLY'||r.currency!=='KGS'||r.persisted!==false||r.tax_status!=='NOT_CALCULATED'||r.payments_enabled!==false||r.subscription_activated!==false||r.launch_offer_finalized!==false||!Array.isArray(r.history)||r.history.length!==events.length||r.history.some((x,i)=>x.event_id!==events[i].event_id||x.kind!==events[i].kind||Number(x.amount)!==Number(events[i].amount)))throw Error(contractBalancesLabels().scope);
  result.innerHTML='<div class="grid two">'+kv(l.cash,money(r.net_simulated_cash,'KGS'))+kv(l.debt,money(r.outstanding,'KGS'))+kv(l.credit,money(r.credit,'KGS'))+kv(l.diff,money(r.discrepancy,'KGS'))+'</div>'+financialBreakdown(r)+table([l.kind,l.amount,l.cash,l.applied,l.debt,l.credit],r.history.map(x=>'<tr><td>'+safe(x.kind==='PAYMENT'?l.payment:l.reversal)+'</td>'+['amount','cash','applied','outstanding','credit'].map(k=>'<td>'+money(x[k],'KGS')+'</td>').join('')+'</tr>'));
 }catch(e){if(current()&&scenarioCurrent())status.textContent=e.message;}finally{if(current())button.disabled=false;}
}
function journalLabels(){
 return ({ru:{title:'Тестовый финансовый журнал',note:'Сохраняемые синтетические операции. Не являются реальными поступлениями или счетами.',open:'Открыть журнал',append:'Добавить тестовую операцию',id:'ID операции',source:'ID исходной оплаты',state:'Тестовый остаток',settled:'Погашен в тесте',due:'Остаток в тесте'},kg:{title:'Тесттик каржы журналы',note:'Сакталган синтетикалык операциялар. Чыныгы түшүм же эсеп эмес.',open:'Журналды ачуу',append:'Тесттик операция кошуу',id:'Операциянын ID',source:'Баштапкы төлөмдүн ID',state:'Тесттик калдык',settled:'Тестте төлөндү',due:'Тесттик карыз'},en:{title:'Synthetic cash journal',note:'Persistent synthetic events, never actual receipts or invoices.',open:'Open journal',append:'Append test event',id:'Event ID',source:'Original payment ID',state:'Test balance',settled:'Settled in test',due:'Outstanding in test'}})[state.lang];
}
function contractBalancesLabels(){
 return ({ru:{title:'Расчёты по договорам · QA',note:'Остатки по каждому подтверждённому договору, включая предыдущие периоды. Это не реальные обязательства к оплате. Суммы разных договоров не зачитываются автоматически.',open:'Открыть журнал',loading:'Загрузка журнала…',saved:'Операция сохранена',scope:'Журнал не соответствует выбранному договору. Откройте его заново.',busy:'Дождитесь завершения текущей операции.'},kg:{title:'Келишимдер боюнча эсептешүүлөр · QA',note:'Ар бир ырасталган келишимдин, анын ичинде мурунку мөөнөттөрдүн калдыктары. Бул чыныгы төлөм милдеттенмелери эмес. Ар башка келишимдердин суммалары автоматтык эсепке алынбайт.',open:'Журналды ачуу',loading:'Журнал жүктөлүүдө…',saved:'Операция сакталды',scope:'Журнал тандалган келишимге туура келбейт. Кайра ачыңыз.',busy:'Учурдагы операциянын аякташын күтүңүз.'},en:{title:'Agreement balances · QA',note:'Balances for each accepted agreement, including previous terms. These are not real amounts payable. Balances are not automatically transferred across agreements.',open:'Open journal',loading:'Loading journal…',saved:'Operation saved',scope:'Journal does not match the selected agreement. Reopen it.',busy:'Finish the current operation first.'}})[state.lang];
}
async function contractBalancesPanel(hotel){
 const l=contractBalancesLabels(),m=simulationLabels(),f=financeBreakdownLabels(),data=await api('/v1/platform/subscription-plans?hotel_id='+hotel);
 if(state.hotelId!==hotel)return '';
 if(!Array.isArray(data)||data.some(x=>x.hotel_id!==hotel))throw Error(l.scope);
 const rows=data.filter(x=>x.customer_acceptance_state==='ACCEPTED'&&x.test_finance);
 const amounts=['net_simulated_cash','outstanding','credit'];
 return '<section class="panel" data-contract-balances-hotel="'+safe(hotel)+'"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(rows.length?table([t('packageType'),t('period'),f.subscription,f.implementation,m.cash,m.debt,m.credit,t('actions')],rows.map(x=>'<tr data-contract-balance-agreement="'+safe(x.agreement_id)+'"><td>'+safe(packageKindLabel(x.package_kind))+' · v'+safe(x.version)+'</td><td>'+safe(x.period_start)+' — '+safe(x.period_end_exclusive)+'</td><td>'+money(x.subscription_term_total,'KGS')+'</td><td>'+money(x.implementation_total,'KGS')+'</td>'+amounts.map(k=>'<td data-contract-balance="'+k+'">'+money(x.test_finance[k],'KGS')+'</td>').join('')+'<td><button type="button" class="outline" data-open-contract-journal="'+safe(x.agreement_id)+'">'+safe(l.open)+'</button></td></tr>')):empty(t('noData')))+'</section>';
}
function updateContractBalance(snapshot){
 if(state.hotelId!==snapshot.hotel_id)return;
 const panel=main.querySelector('[data-contract-balances-hotel]');
 if(!panel||panel.dataset.contractBalancesHotel!==snapshot.hotel_id)return;
 const row=[...panel.querySelectorAll('[data-contract-balance-agreement]')].find(x=>x.dataset.contractBalanceAgreement===snapshot.agreement_id);
 if(!row)return;
 for(const cell of row.querySelectorAll('[data-contract-balance]'))cell.textContent=money(snapshot[cell.dataset.contractBalance],'KGS');
}
async function selectContractJournal(button){
 const form=main.querySelector('#synthetic-journal-open'),agreement=button.dataset.openContractJournal;
 if(!form||form.dataset.hotel!==state.hotelId)return;
 if(form.dataset.saving==='true'){form.querySelector('[role=status]').textContent=contractBalancesLabels().busy;return;}
 if(![...form.elements.agreement_id.options].some(x=>x.value===agreement)){form.querySelector('[role=status]').textContent=contractBalancesLabels().scope;return;}
 form.elements.agreement_id.value=agreement;await openSyntheticJournal(form);
 if(form.isConnected&&form.elements.agreement_id.value===agreement)form.scrollIntoView({block:'start',behavior:'smooth'});
}
async function syntheticJournalPanel(){
 const hotel=state.hotelId,l=journalLabels(),r=await api('/v1/platform/agreement-drafts?hotel_id='+hotel);
 if(state.hotelId!==hotel)return '';
 if(r.agreements.some(a=>a.hotel_id!==hotel)||(r.acceptances||[]).some(a=>a.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 const ids=new Set((r.acceptances||[]).map(x=>x.agreement_id)),rows=r.agreements.filter(a=>ids.has(a.id));
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(rows.length?'<form id="synthetic-journal-open" data-hotel="'+safe(hotel)+'"><label>'+safe(customerLabels().agreements)+'<select name="agreement_id">'+rows.map(a=>'<option value="'+safe(a.id)+'">'+safe(packageKindLabel(a.terms?.package_kind))+' · v'+safe(a.version)+'</option>').join('')+'</select></label><button type="submit" class="outline">'+safe(l.open)+'</button><div role="status"></div><div class="journal-result"></div></form>':empty(t('noData')))+'</section>';
}
function creditApplyLabel(){return ({ru:'Зачесть переплату',kg:'Ашыкча төлөмдү эсепке алуу',en:'Apply credit'})[state.lang];}
function journalOperationLabel(kind){const l=simulationLabels();return kind==='CREDIT_APPLY'?creditApplyLabel():kind==='PAYMENT'?l.payment:l.reversal;}
function financeBreakdownLabels(){
 return ({ru:{title:'Детализация начислений',subscription:'Подписка',implementation:'Внедрение',charged:'Начислено по условиям',gross:'Оплаты до возвратов',refunded:'Возвращено',receipts:'Остатки исходных оплат',refundable:'Доступно к возврату',credit:'Доступно к зачёту',full:'Полностью сторнировать оплату',correct:'Ошибочную оплату можно сторнировать возвратом и внести заново. Старые записи сохраняются. Только тестовые операции.',limit:'Достигнут лимит операций журнала',amountError:'Введите положительную сумму с точностью до двух знаков.'},kg:{title:'Эсептөөлөрдүн деталдары',subscription:'Жазылуу',implementation:'Орнотуу',charged:'Шарттар боюнча эсептелди',gross:'Кайтарууга чейинки төлөмдөр',refunded:'Кайтарылды',receipts:'Баштапкы төлөмдөрдүн калдыгы',refundable:'Кайтарууга жеткиликтүү',credit:'Эсепке алууга жеткиликтүү',full:'Төлөмдү толук кайтаруу',correct:'Туура эмес төлөмдү кайтарып, кайра киргизүүгө болот. Мурунку жазуулар сакталат. Тесттик операциялар гана.',limit:'Журналдагы операциялардын чеги толду',amountError:'Эки ондук белгиге чейинки оң сумманы киргизиңиз.'},en:{title:'Charge breakdown',subscription:'Subscription',implementation:'Implementation',charged:'Contract charges',gross:'Receipts before refunds',refunded:'Refunded',receipts:'Original receipt balances',refundable:'Available to refund',credit:'Available to apply',full:'Reverse full remaining receipt',correct:'Correct an erroneous receipt by reversing it and recording a new one. Original entries remain. Test events only.',limit:'Journal event limit reached',amountError:'Enter a positive amount with up to two decimal places.'}})[state.lang];
}
function financialBreakdown(r){
 const l=financeBreakdownLabels(),m=simulationLabels(),j=journalLabels();
 if(!Array.isArray(r.charge_lines))return '';
 return '<h3>'+safe(l.title)+'</h3><div class="grid two">'+kv(l.gross,money(r.gross_simulated_receipts,'KGS'))+kv(l.refunded,money(r.total_simulated_refunds,'KGS'))+'</div>'+
 table([m.kind,l.charged,m.applied,m.debt],r.charge_lines.map(x=>'<tr><td>'+safe(l[x.kind])+'</td>'+['charged','applied','outstanding'].map(k=>'<td>'+money(x[k],'KGS')+'</td>').join('')+'</tr>'))+
 '<h3>'+safe(l.receipts)+'</h3>'+((r.receipt_balances||[]).length?table([j.source,l.gross,l.refunded,l.refundable,l.credit],r.receipt_balances.map(x=>'<tr><td>'+safe(x.payment_id)+'</td>'+['original','refunded','refundable','credit'].map(k=>'<td>'+money(x[k],'KGS')+'</td>').join('')+'</tr>')):empty(t('noData')));
}
function journalAmountLimitLabels(){
 return ({ru:{refund:'Сумма превышает доступный остаток исходной оплаты.',credit:'Сумма превышает доступную переплату или задолженность.'},kg:{refund:'Сумма баштапкы төлөмдүн жеткиликтүү калдыгынан ашат.',credit:'Сумма жеткиликтүү ашыкча төлөмдөн же карыздан ашат.'},en:{refund:'Amount exceeds the refundable receipt balance.',credit:'Amount exceeds available credit or outstanding debt.'}})[state.lang];
}
function refreshJournalOperation(form){
 const kind=form.elements.event_kind?.value,source=form.elements.payment_id;
 if(!source||!kind)return;
 for(const option of source.options){
  const eligible=!option.value||(kind!=='PAYMENT'&&Number(kind==='REFUND'?option.dataset.refundable:option.dataset.credit)>0);
  option.hidden=!eligible;option.disabled=!eligible;
  if(option.value){const l=financeBreakdownLabels(),credit=kind==='CREDIT_APPLY';option.textContent=option.value+' · '+(credit?l.credit:l.refundable)+': '+money(credit?option.dataset.credit:option.dataset.refundable,'KGS');}
 }
 if(kind==='PAYMENT'||source.selectedOptions[0]?.disabled)source.value='';
 source.disabled=kind==='PAYMENT';
 const full=form.querySelector('[data-journal-full-refund]');if(full)full.disabled=kind!=='REFUND'||Number(source.selectedOptions[0]?.dataset.refundable||0)<=0;
}
function renderSyntheticJournal(container,r){
 const l=journalLabels(),m=simulationLabels(),jl=historicalJournalLabels();
 const payments=r.events.filter(e=>e.kind==='PAYMENT'),fl=financeBreakdownLabels();
 container.dataset.journalExport=JSON.stringify({hotel:r.hotel_id,agreement:r.agreement_id,events:r.events});
 container.dataset.outstanding=String(r.outstanding);
 container.innerHTML='<div class="grid two">'+kv(l.state,r.test_balance_state==='TEST_SETTLED'?l.settled:l.due)+kv(m.cash,money(r.net_simulated_cash,'KGS'))+kv(m.debt,money(r.outstanding,'KGS'))+kv(m.credit,money(r.credit,'KGS'))+kv(m.diff,money(r.discrepancy,'KGS'))+'</div>'+financialBreakdown(r)+'<button type="button" class="outline" data-journal-export>'+safe(invoiceRegistryLabels().journal)+'</button>'+
 table([l.id,m.kind,m.amount,l.source,jl.date,jl.actor],r.events.map(e=>'<tr><td>'+safe(e.event_id)+'</td><td>'+safe(journalOperationLabel(e.kind))+'</td><td>'+money(e.amount,'KGS')+'</td><td>'+safe(e.payment_id||'—')+'</td><td>'+safe(date(e.created_at))+'</td><td>'+safe(e.created_by||'—')+'</td></tr>'))+
 (r.sequence<100?info(fl.correct,'info')+'<div class="admin-form journal-append"><input type="hidden" name="journal_agreement_id" value="'+safe(r.agreement_id)+'"><input type="hidden" name="expected_sequence" value="'+safe(r.sequence)+'"><label>'+safe(m.kind)+'<select name="event_kind"><option value="PAYMENT">'+safe(m.payment)+'</option><option value="REFUND">'+safe(m.reversal)+'</option><option value="CREDIT_APPLY">'+safe(creditApplyLabel())+'</option></select></label><label>'+safe(l.id)+'<input name="event_id" value="'+safe('event-'+(r.sequence+1))+'" maxlength="64"></label><label>'+safe(m.amount)+'<input name="event_amount" inputmode="decimal" maxlength="15"></label><label>'+safe(l.source)+'<select name="payment_id"><option value="">'+safe(jl.select)+'</option>'+payments.map(p=>{const b=(r.receipt_balances||[]).find(x=>x.payment_id===p.event_id);return '<option value="'+safe(p.event_id)+'" data-refundable="'+safe(b?.refundable||'0')+'" data-credit="'+safe(b?.credit||'0')+'">'+safe(p.event_id)+' · '+safe(fl.refundable)+': '+money(b?.refundable,'KGS')+'</option>';}).join('')+'</select></label><button type="button" class="outline" data-journal-full-refund>'+safe(fl.full)+'</button><button type="button" class="primary" data-journal-append>'+safe(l.append)+'</button></div>':info(fl.limit,'info'));
 const form=container.closest('form');if(form)refreshJournalOperation(form);
}
function journalSnapshotMatches(r,hotel,agreement){
 return r?.hotel_id===hotel&&r.agreement_id===agreement&&r.mode==='SYNTHETIC_ONLY'&&r.currency==='KGS'&&r.persisted===true&&r.journal==='SYNTHETIC_QA_ONLY'&&r.payments_enabled===false&&r.subscription_activated===false&&r.launch_offer_finalized===false&&Number.isInteger(r.sequence)&&r.sequence>=0&&r.sequence<=100&&Array.isArray(r.events)&&r.events.length===r.sequence&&r.events.every((e,i)=>e.sequence===i+1);
}
function journalAppendMatches(r,event,expected){
 return r.sequence>=expected&&r.events.some(e=>e.event_id===event.event_id&&e.kind===event.kind&&Number(e.amount)===Number(event.amount)&&(e.payment_id??null)===(event.payment_id??null));
}
async function openSyntheticJournal(form){
 const l=contractBalancesLabels(),d=new FormData(form),status=form.querySelector('[role=status]'),button=form.querySelector('button[type=submit]'),hotel=form.dataset.hotel,agreement=d.get('agreement_id'),container=form.querySelector('.journal-result');
 const subject=state.me?.subject_id;
 if(form.dataset.saving==='true'||!form.isConnected||state.hotelId!==hotel||state.me?.role!=='SUPER_ADMIN'||!subject)return;
 const request=String(Number(form.dataset.journalRequest||0)+1);form.dataset.journalRequest=request;
 const current=()=>form.isConnected&&state.hotelId===hotel&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject&&form.elements.agreement_id.value===agreement&&form.dataset.journalRequest===request;
 status.textContent=l.loading;container.innerHTML='';delete container.dataset.journalExport;button.disabled=true;
 try{const r=await api('/v1/platform/synthetic-cash-journal?hotel_id='+hotel+'&agreement_id='+agreement);
 if(!current())return;if(!journalSnapshotMatches(r,hotel,agreement))throw Error(l.scope);
 renderSyntheticJournal(container,r);updateContractBalance(r);status.textContent='';}
 catch(e){if(current())status.textContent=e.message;}finally{if(form.isConnected&&form.dataset.journalRequest===request)button.disabled=false;}
}
async function appendSyntheticJournal(button){
 const form=button.closest('form'),l=contractBalancesLabels(),d=new FormData(form),status=form.querySelector('[role=status]'),hotel=form.dataset.hotel,agreement=d.get('journal_agreement_id'),selector=form.elements.agreement_id,open=form.querySelector('button[type=submit]');
 const subject=state.me?.subject_id;
 if(form.dataset.saving==='true'||button.disabled||state.hotelId!==hotel||!form.isConnected||state.me?.role!=='SUPER_ADMIN'||!subject)return;
 if(d.get('agreement_id')!==agreement){await openSyntheticJournal(form);return;}
 button.disabled=true;selector.disabled=true;open.disabled=true;form.dataset.saving='true';status.textContent='';
 const current=()=>form.isConnected&&state.hotelId===hotel&&selector.value===agreement&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 try{
  const event={kind:d.get('event_kind'),event_id:d.get('event_id'),amount:String(d.get('event_amount')||'').trim()};
  if(!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/.test(event.amount)||Number(event.amount)<=0)throw Error(financeBreakdownLabels().amountError);
  if(event.kind!=='PAYMENT'){
   event.payment_id=d.get('payment_id');
   if(!event.payment_id)throw Error(historicalJournalLabels().select);
   const receipt=form.elements.payment_id.selectedOptions[0],limits=journalAmountLimitLabels();
   if(event.kind==='REFUND'&&Number(event.amount)>Number(receipt?.dataset.refundable||0))throw Error(limits.refund);
   if(event.kind==='CREDIT_APPLY'){
    const debt=Number(form.querySelector('.journal-result').dataset.outstanding||0);
    if(Number(event.amount)>Math.min(Number(receipt?.dataset.credit||0),debt))throw Error(limits.credit);
   }
  }
  const expected=Number(d.get('expected_sequence'));
  const r=await saveQaCatalogAction('synthetic-cash-journal',{hotel_id:hotel,agreement_id:agreement,expected_sequence:expected,event});
  if(!current())return;
  if(!journalSnapshotMatches(r,hotel,agreement)||!journalAppendMatches(r,event,expected)){const err=Error(l.scope);err.status=409;throw err;}
  renderSyntheticJournal(form.querySelector('.journal-result'),r);updateContractBalance(r);status.textContent=l.saved;
 }catch(e){if(current()){
  status.textContent=e.message;
  if(e.status===409){
   const msg=({ru:'Журнал изменился или операция уже зарегистрирована. Откройте журнал заново, сверив историю перед повторным вводом.',kg:'Журнал өзгөрдү же операция катталган. Кайра киргизүүдөн мурда журналды ачып, тарыхты салыштырыңыз.',en:'The journal changed or the event already exists. Reopen the journal and check its history before entering the event again.'})[state.lang];
   status.textContent=msg;const result=form.querySelector('.journal-result');result.querySelectorAll('.journal-append input,.journal-append select,.journal-append button').forEach(el=>el.disabled=true);
  }
 }}
 finally{form.dataset.saving='false';selector.disabled=false;open.disabled=false;if(button.isConnected&&button.closest('.journal-append')?.querySelector('input[name=expected_sequence]')?.disabled!==true)button.disabled=false;}
}
async function openIssuedInvoice(button){
 const hotel=button.dataset.financeHotel,invoice=button.dataset.issuedInvoice;
 state.hotelId=hotel;state.hotelTab='finance';state.view='hotel';
 await render();
 if(state.hotelId!==hotel||state.hotelTab!=='finance'||state.view!=='hotel')return;
 const row=[...main.querySelectorAll('[data-reconciliation-invoice]')].find(r=>r.dataset.reconciliationInvoice===invoice);
 if(row)row.scrollIntoView({block:'center',behavior:'smooth'});
}
async function financeReconciliationPanel(){
 const l=({ru:{title:'Финансовая сверка',amount_due:'Выставлено',net_confirmed_cash:'Получено за вычетом возвратов',net_applied_to_lines:'Зачтено',outstanding:'Задолженность',unapplied_cash_credit:'Переплата',ok:'Сверка пройдена',bad:'Расхождение',note:'Только выставленные счета с подтверждённым выпуском. Черновики не являются задолженностью.'},kg:{title:'Каржылык салыштыруу',amount_due:'Эсептелген',net_confirmed_cash:'Кайтаруулардан кийинки түшүм',net_applied_to_lines:'Эсепке алынган',outstanding:'Карыз',unapplied_cash_credit:'Ашыкча төлөм',ok:'Салыштыруу ийгиликтүү',bad:'Айырма бар',note:'Ырасталган эсептер гана. Долбоорлор карыз болуп эсептелбейт.'},en:{title:'Financial reconciliation',amount_due:'Issued total',net_confirmed_cash:'Net confirmed cash',net_applied_to_lines:'Applied',outstanding:'Outstanding',unapplied_cash_credit:'Unapplied credit',ok:'Reconciled',bad:'Discrepancy',note:'Only invoices with issuance evidence. Drafts are not receivables.'}})[state.lang];
 const hotel=state.hotelId,r=await api('/v1/platform/financial-reconciliation?hotel_id='+hotel),keys=['amount_due','net_confirmed_cash','net_applied_to_lines','outstanding','unapplied_cash_credit'];
 if(state.hotelId!==hotel)return '';
 if(r.hotel_id!==hotel||!Array.isArray(r.invoices)||r.invoices.some(x=>x.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+'<div class="grid three">'+keys.map(k=>kv(l[k],money(r.totals[k],r.currency))).join('')+'</div>'+
 (r.invoice_count?info(r.reconciled?l.ok:l.bad,r.reconciled?'info':'error')+table([t('invoice'),t('status'),...keys.map(k=>l[k])],r.invoices.map(x=>'<tr data-reconciliation-invoice="'+safe(x.invoice_id)+'"><td>'+safe(x.invoice_number||x.invoice_id)+'</td><td>'+safe(registryStatus(x.balance_status||x.status,invoiceRegistryLabels()))+'</td>'+keys.map(k=>'<td>'+money(x[k],x.currency)+'</td>').join('')+'</tr>')):empty(t('noInvoices')))+'</section>';
}

function assignmentLabels(){
 return ({ru:{title:'Закрепление агента',assign:'Закрепить агента',release:'Снять закрепление',none:'Агент не закреплён',history:'История закрепления',note:'Закрепление в QA не подтверждает продажу, комиссию или выплату.',salary:'Зарплата в месяц',connection:'За подключение гостиницы',addon:'За дополнительный модуль в месяц',target:'План гостиниц в месяц',terms:'Условия агента',assigned:'Текущие закрепления QA',eligible:'Начисления требуют подтверждённой оплаты и действующих трудовых условий.'},kg:{title:'Агентти бекитүү',assign:'Агентти бекитүү',release:'Бекитүүнү алып салуу',none:'Агент бекитилген эмес',history:'Бекитүү тарыхы',note:'QA бекитүүсү сатуу, комиссия же төлөмдү ырастабайт.',salary:'Айлык акы',connection:'Мейманкананы кошуу үчүн',addon:'Кошумча модуль үчүн айына',target:'Айлык мейманкана планы',terms:'Агенттин шарттары',assigned:'Учурдагы QA бекитүүлөрү',eligible:'Эсептөөлөр ырасталган төлөмдү жана жарактуу эмгек шарттарын талап кылат.'},en:{title:'Agent assignment',assign:'Assign agent',release:'Release assignment',none:'No assigned agent',history:'Assignment history',note:'QA assignment does not confirm a sale, commission or payout.',salary:'Monthly salary',connection:'Per hotel connection',addon:'Per additional module per month',target:'Monthly hotel target',terms:'Agent terms',assigned:'Current QA assignments',eligible:'Accruals require verified payments and valid employment terms.'}})[state.lang];
}
async function agentCommissionReviewPanel(){
 const l=({ru:{title:'Основания комиссий · QA',note:'Сценарий полной тестовой оплаты подписки, не начисление. Момент возникновения комиссии, возвраты, годовая оплата и неполный месяц требуют согласования. Включённые в тариф модули не считаются дополнительными.',connection:'Разовое подключение (сценарий)',modules:'Дополнительные модули',monthly:'Модульная комиссия за месяц (сценарий)',settled:'Дата тестового погашения',review:'На рассмотрение',notReady:'Нет основания для сценария',refund:'Возвраты',noAssignment:'Нет закрепления',first:'Первое тестовое погашение',reopened:'Долг возник повторно — требуется рассмотрение'},kg:{title:'Комиссиянын негиздери · QA',note:'Жазылууну толук тесттик төлөө сценарийи, эсептөө эмес. Комиссиянын учуру, кайтаруу, жылдык төлөм жана толук эмес ай макулдашылышы керек. Тарифке кирген модулдар кошумча эмес.',connection:'Бир жолку кошуу (сценарий)',modules:'Кошумча модулдар',monthly:'Айлык модуль комиссиясы (сценарий)',settled:'Тесттик төлөм жабылган күн',review:'Карап чыгуу',notReady:'Сценарийге негиз жок',refund:'Кайтаруулар',noAssignment:'Бекитүү жок',first:'Биринчи тесттик төлөмдүн жабылышы',reopened:'Карыз кайра пайда болду — карап чыгуу керек'},en:{title:'Commission evidence · QA',note:'Full synthetic subscription settlement scenario, not accrual. Commission trigger, refunds, annual payments and partial months require approval. Included modules are not add-ons.',connection:'One-time connection (scenario)',modules:'Add-on modules',monthly:'Monthly add-on commission (scenario)',settled:'Synthetic settlement date',review:'For review',notReady:'Scenario not qualified',refund:'Refunds',noAssignment:'Unassigned',first:'First synthetic settlement',reopened:'Debt reopened — review required'}})[state.lang];
 const hotel=state.hotelId,r=await api('/v1/platform/agent-commission-review?hotel_id='+hotel),em=employmentLabels(),m=simulationLabels();
 if(state.hotelId!==hotel)return '';
 if(r.hotel_id!==hotel||r.mode!=='SYNTHETIC_REVIEW_ONLY'||r.commission_accrued!==false||r.payments_enabled!==false||r.payouts_enabled!==false||!Array.isArray(r.agreements))throw Error(contractBalancesLabels().scope);
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+'<div class="grid two">'+kv(l.connection,money(r.connection_scenario_kg,'KGS'))+'</div>'+
 (r.agreements.length?table([t('skuVersion'),t('packageType'),t('period'),m.debt,l.refund,l.first,l.settled,t('agent'),t('status'),l.modules,l.monthly,t('actions')],r.agreements.map(x=>'<tr><td>v'+safe(x.version)+'</td><td>'+safe(packageKindLabel(x.package_kind))+'</td><td>'+safe(x.period_start)+' — '+safe(x.period_end_exclusive)+'</td><td>'+money(x.subscription_outstanding,'KGS')+'</td><td>'+money(x.refunds,'KGS')+'</td><td>'+safe(date(x.first_settled_at))+'</td><td>'+safe(date(x.settled_at))+'</td><td>'+safe(x.agent_name||l.noAssignment)+'</td><td>'+safe(em[x.employment_at_settlement]||l.noAssignment)+'</td><td>'+safe(x.additional_modules.map(commercialModuleLabel).join(', ')||'—')+'</td><td>'+money(x.monthly_module_scenario_kg,'KGS')+'</td><td>'+safe(x.settlement_reopened?l.reopened:x.state==='REVIEW_ONLY'?l.review:l.notReady)+(x.agreement_id===r.connection_candidate?' · '+safe(l.connection):'')+'</td></tr>')):empty(t('noData')))+'</section>';
}
async function agentAssignmentPanel(){
 const hotel=state.hotelId,l=assignmentLabels(),r=await api('/v1/platform/agent-assignments?hotel_id='+hotel),a=r.current;
 if(state.hotelId!==hotel)return '';
 if(r.hotel_id!==hotel||(a&&a.hotel_id!==hotel)||!Array.isArray(r.history)||r.history.some(x=>x.hotel_id!==hotel))throw Error(contractBalancesLabels().scope);
 const select=a?'<input type="hidden" name="agent_id" value="'+safe(a.agent_id)+'"><p>'+safe(r.agents.find(x=>x.id===a.agent_id)?.platform_subject_id||a.agent_id)+'</p>':'<select name="agent_id" required>'+r.agents.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.platform_subject_id)+'</option>').join('')+'</select>';
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(!a?'<p>'+safe(l.none)+'</p>':'')+((a||r.agents.length)?'<form id="agent-assignment-form" data-hotel="'+safe(hotel)+'" class="admin-form"><input type="hidden" name="expected_revision" value="'+safe(r.revision)+'"><input type="hidden" name="action" value="'+(a?'RELEASE':'ASSIGN')+'">'+select+'<button class="primary" type="submit">'+safe(a?l.release:l.assign)+'</button><div role="status"></div></form>':'')+'<h3>'+safe(l.history)+'</h3>'+(r.history.length?table([t('skuVersion'),t('agent'),t('actions'),t('periodStart')],r.history.map(x=>'<tr><td>'+safe(x.revision)+'</td><td>'+safe(r.agents.find(a=>a.id===x.agent_id)?.platform_subject_id||x.agent_id)+'</td><td>'+safe(x.action==='ASSIGN'?l.assign:l.release)+'</td><td>'+safe(date(x.created_at))+'</td></tr>')):empty(t('noData')))+'</section>';
}
async function saveAgentAssignment(form){
 const hotel=form.dataset.hotel,b=form.querySelector('button'),status=form.querySelector('[role=status]'),subject=state.me?.subject_id;
 const current=()=>form.isConnected&&hotel&&hotel===state.hotelId&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 if(b.disabled)return;
 if(!current()||!subject){status.textContent=contractBalancesLabels().scope;return;}
 const d=new FormData(form),agent=String(d.get('agent_id')||''),rawRevision=d.get('expected_revision'),revision=Number(rawRevision),action=String(d.get('action')||'');
 if(!agent||rawRevision===null||String(rawRevision).trim()===''||!Number.isInteger(revision)||revision<0||revision>2147483646||!['ASSIGN','RELEASE'].includes(action)){status.textContent=contractBalancesLabels().scope;return;}
 b.disabled=true;
 try{
  const result=await saveQaCatalogAction('agent-assignments',{hotel_id:hotel,agent_id:agent,expected_revision:revision,action});
  if(!current())return;
  if(result?.hotel_id!==hotel||result.agent_id!==agent||result.revision!==revision+1||result.action!==action||result.payments_enabled!==false||result.payouts_enabled!==false)throw Error(contractBalancesLabels().scope);
  await render();
 }catch(e){if(current())status.textContent=e.message;}finally{if(current())b.disabled=false;}
}
function employmentLabels(){
 return ({ru:{title:'Статус работы агента',WORKING:'Работает',STOPPED:'Работа прекращена',UNRECORDED:'Не оформлено',start:'Начать работу',stop:'Прекратить работу',plan:'Новые закрепления за месяц (QA)',paid:'Подтверждённые продажи',unknown:'Нет подтверждённых данных',note:'Статус QA не отключает аккаунт и не создаёт зарплатные обязательства. Закрепления не равны продажам.'},kg:{title:'Агенттин иш абалы',WORKING:'Иштейт',STOPPED:'Иш токтотулду',UNRECORDED:'Каттала элек',start:'Ишти баштоо',stop:'Ишти токтотуу',plan:'Айдагы жаңы бекитүүлөр (QA)',paid:'Ырасталган сатуулар',unknown:'Ырасталган маалымат жок',note:'QA абалы аккаунтту өчүрбөйт жана эмгек акы милдеттенмесин түзбөйт. Бекитүү сатуу эмес.'},en:{title:'Agent employment',WORKING:'Working',STOPPED:'Stopped',UNRECORDED:'Not recorded',start:'Start employment',stop:'Stop employment',plan:'New monthly assignments (QA)',paid:'Verified sales',unknown:'Not verified',note:'QA status does not disable the account or create payroll liabilities. Assignments are not sales.'}})[state.lang];
}
async function agentEmploymentPanel(){
 const l=employmentLabels(),r=await api('/v1/platform/agent-employment');
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+participantRosterSummary(r.agents,'agents')+(r.agents.length?table([t('agent'),t('status'),t('periodStart'),t('actions')],r.agents.map(a=>{
  const working=a.action==='START',status=working?'WORKING':a.action==='STOP'?'STOPPED':'UNRECORDED';
  return '<tr><td>'+safe(a.platform_subject_id)+'</td><td>'+safe(l[status])+'</td><td>'+safe(a.created_at?date(a.created_at):'—')+'</td><td>'+((working||a.status==='ACTIVE')?'<form class="agent-employment-form"><input type="hidden" name="agent_id" value="'+safe(a.agent_id)+'"><input type="hidden" name="expected_revision" value="'+safe(a.revision)+'"><input type="hidden" name="action" value="'+(working?'STOP':'START')+'"><button class="outline" type="submit">'+safe(working?l.stop:l.start)+'</button><div role="status"></div></form>':'—')+'</td></tr>';
 })):empty(t('noData')))+'</section>';
}
async function saveAgentEmployment(form){
 const d=new FormData(form),b=form.querySelector('button'),status=form.querySelector('[role=status]'),subject=state.me?.subject_id,agent=String(d.get('agent_id')||''),revision=Number(d.get('expected_revision')),action=String(d.get('action'));
 const current=()=>form.isConnected&&state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&state.me?.subject_id===subject;
 if(b.disabled)return;
 if(!current()||!agent||!Number.isInteger(revision)||revision<0||revision>2147483646||!['START','STOP'].includes(action)){status.textContent=contractBalancesLabels().scope;return;}
 b.disabled=true;
 try{const result=await saveQaCatalogAction('agent-employment',{agent_id:agent,expected_revision:revision,action});if(!current())return;
 if(result.agent_id!==agent||result.revision!==revision+1||result.action!==action||result.payouts_enabled!==false)throw Error(contractBalancesLabels().scope);
 await render();}catch(e){if(current())status.textContent=e.message;}finally{if(form.isConnected)b.disabled=false;}
}
function agentEmploymentSummary(a){
 const l=employmentLabels();
 return '<section class="panel"><h2>'+safe(l.title)+'</h2><div class="grid two">'+kv(t('status'),l[a.employment_state]||l.UNRECORDED)+kv(l.plan,a.qa_new_assignments_this_month==null||a.monthly_target==null?l.unknown:String(a.qa_new_assignments_this_month)+' / '+a.monthly_target)+kv(l.paid,a.paid_connections==null?l.unknown:String(a.paid_connections))+'</div>'+info(l.note,'info')+'</section>';
}
function agentForecastLabels(){
 return ({ru:{title:'Калькулятор месячного дохода',note:'Прогноз, не начисление. Введите предполагаемое количество оплаченных новых гостиниц и дополнительных модулей. Расчёт только за полный рабочий месяц.',hotels:'Новые оплаченные гостиницы',modules:'Оплаченные дополнительные модули',calculate:'Рассчитать прогноз',progress:'Выполнение плана в сценарии',total:'Прогноз дохода',blocked:'Прогноз будущего дохода недоступен без действующего статуса работы. Ранее заработанные суммы не аннулируются.',invalid:'Укажите целые неотрицательные количества.'},kg:{title:'Айлык киреше калькулятору',note:'Болжол, эсептөө эмес. Болжолдонгон төлөнгөн жаңы мейманканаларды жана кошумча модулдарды киргизиңиз. Толук иш айы үчүн гана.',hotels:'Жаңы төлөнгөн мейманканалар',modules:'Төлөнгөн кошумча модулдар',calculate:'Болжолду эсептөө',progress:'Сценарийдеги пландын аткарылышы',total:'Киреше болжолу',blocked:'Иштөө абалы жок болсо келечектеги киреше болжолу жеткиликсиз. Мурунку эсептөөлөр жокко чыгарылбайт.',invalid:'Терс эмес бүтүн сандарды киргизиңиз.'},en:{title:'Monthly income calculator',note:'Forecast only, not accrued earnings. Enter hypothetical paid new hotels and paid add-on modules. Full working month only.',hotels:'New paid hotels',modules:'Paid add-on modules',calculate:'Calculate forecast',progress:'Scenario target progress',total:'Projected income',blocked:'Future forecast requires working status. Previously earned amounts are not erased.',invalid:'Enter non-negative whole numbers.'}})[state.lang];
}
function agentForecastPanel(a){
 const l=agentForecastLabels();
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(a.employment_state==='WORKING'?'<form id="agent-forecast-form" class="admin-form"><label>'+safe(l.hotels)+'<input type="number" name="hotels" min="0" max="10000" step="1" value="0" required></label><label>'+safe(l.modules)+'<input type="number" name="modules" min="0" max="100000" step="1" value="0" required></label><input type="hidden" name="salary" value="'+safe(a.monthly_salary)+'"><input type="hidden" name="connection" value="'+safe(a.connection_fee)+'"><input type="hidden" name="addon" value="'+safe(a.monthly_addon_fee)+'"><input type="hidden" name="target" value="'+safe(a.monthly_target)+'"><button type="submit" class="primary">'+safe(l.calculate)+'</button><div role="status" aria-live="polite"></div></form>':info(l.blocked,'info'))+'</section>';
}
function calculateAgentForecast(form){
 const l=agentForecastLabels(),m=assignmentLabels(),d=new FormData(form),out=form.querySelector('[role=status]');
 const required=['hotels','modules','target','salary','connection','addon'];
 if(required.some(k=>d.get(k)==null||String(d.get(k)).trim()===''||!/^\d+(?:\.\d{1,2})?$/.test(String(d.get(k)).trim()))){out.textContent=l.invalid;return;}
 const hotels=Number(d.get('hotels')),modules=Number(d.get('modules')),target=Number(d.get('target'));
 if(![hotels,modules].every(Number.isSafeInteger)||hotels<0||hotels>10000||modules<0||modules>100000||!Number.isSafeInteger(target)||target<1){out.textContent=l.invalid;return;}
 const cents=name=>Math.round(Number(d.get(name))*100);
 const salary=cents('salary'),connections=hotels*cents('connection'),addons=modules*cents('addon');
 if(![salary,connections,addons,salary+connections+addons].every(v=>Number.isSafeInteger(v)&&v>=0)){out.textContent=l.invalid;return;}
 out.innerHTML='<div class="grid two">'+kv(m.salary,money(salary/100,'KGS'))+kv(m.connection,money(connections/100,'KGS'))+kv(m.addon,money(addons/100,'KGS'))+kv(l.progress,hotels+' / '+target+' ('+Math.round(hotels/target*100)+'%)')+kv(l.total,money((salary+connections+addons)/100,'KGS'))+'</div>';
}
function agentStatementLabels(){
 return ({ru:{title:'Начисления по гостиницам',assignmentHistory:'История закреплений за период',employmentHistory:'История трудового статуса',recorded:'Начисления реестра QA',assigned:'Закреплено',released:'Снято закрепление',note:'Начисления ниже отражают сохранённый реестр QA, а не расчёт оклада и не подтверждённые выплаты. Прогноз и закрепления не являются заработанными комиссиями.',more:'Показаны последние 100 записей.',assignmentProgress:'Новые закрепления относительно месячного ориентира',remaining:'До ориентира',targetNote:'Это показатель закреплений, не выполнение плана оплаченных продаж.',download:'Экспорт начислений за период'},kg:{title:'Мейманканалар боюнча эсептөөлөр',assignmentHistory:'Мезгилдеги бекитүү тарыхы',employmentHistory:'Иш абалынын тарыхы',recorded:'QA реестриндеги эсептөөлөр',assigned:'Бекитилди',released:'Бекитүү алынды',note:'Төмөнкү эсептөөлөр QA реестрин көрсөтөт. Бул айлык акы же ырасталган төлөм эмес. Болжол жана бекитүү комиссия болуп эсептелбейт.',more:'Акыркы 100 жазуу көрсөтүлдү.',assignmentProgress:'Айлык багытка салыштырмалуу жаңы бекитүүлөр',remaining:'Багытка чейин',targetNote:'Бул бекитүүлөрдүн көрсөткүчү, төлөнгөн сатуунун планы эмес.',download:'Мезгилдеги эсептөөлөрдү экспорттоо'},en:{title:'Earnings by hotel',assignmentHistory:'Assignment history for period',employmentHistory:'Employment history',recorded:'Recorded QA earnings',assigned:'Assigned',released:'Released',note:'Amounts reflect the saved QA ledger, not salary or verified payouts. Forecasts and assignments are not earned commissions.',more:'Latest 100 records shown.',assignmentProgress:'New assignments against monthly benchmark',remaining:'To benchmark',targetNote:'Assignment indicator, not paid-sales target attainment.',download:'Export period earnings'}})[state.lang];
}
function agentStatementReconciles(r){
 const parse=v=>typeof v==='string'?(v.startsWith('-')?(()=>{const n=partnerAmountCents(v.slice(1),true);return n===null?null:-n;})():partnerAmountCents(v,true)):null;
 if(r.role!=='SALES_AGENT'||r.actual_paid_kg!==null||r.outstanding_payable_kg!==null||r.data_provenance!=='QA_ONLY_NOT_BANK_RECONCILED'||!Array.isArray(r.agent_hotel_earnings)||!Array.isArray(r.qa_assignments)||!Number.isSafeInteger(r.events)||r.events<0)return false;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(r.period_start||'')||!/^\d{4}-\d{2}-\d{2}$/.test(r.period_end||'')||r.period_start>r.period_end)return false;
 const ids=rows=>rows.every(x=>x&&typeof x.hotel_id==='string'&&x.hotel_id.length>0)&&new Set(rows.map(x=>x.hotel_id)).size===rows.length;
 if(!ids(r.qa_assignments)||!ids(r.agent_hotel_earnings))return false;
 let g=0n,v=0n,n=0n,count=0n;
 for(const row of r.agent_hotel_earnings){
  const a=parse(row.gross),b=parse(row.reversed),c=parse(row.net);
  if(a===null||b===null||c===null||a<0n||b<0n||a-b!==c||!Number.isSafeInteger(row.events)||row.events<1)return false;
  g+=a;v+=b;n+=c;count+=BigInt(row.events);
 }
 return g===parse(r.accrued_gross_kg)&&v===parse(r.reversed_kg)&&n===parse(r.net_accrued_kg)&&count===BigInt(r.events);
}
function agentPortfolioRows(r){
 const rows=new Map();
 for(const h of r.qa_assignments||[])rows.set(h.hotel_id,{hotel_id:h.hotel_id,display_name:h.display_name,hotel_status:h.status,assigned_at:h.assigned_at,current:true,gross:null,reversed:null,net:null,events:0});
 for(const e of r.agent_hotel_earnings||[]){
  const prior=rows.get(e.hotel_id);
  rows.set(e.hotel_id,{hotel_id:e.hotel_id,display_name:prior?.display_name||e.display_name||e.hotel_id,hotel_status:prior?.hotel_status||null,assigned_at:prior?.assigned_at||null,current:Boolean(prior),gross:e.gross,reversed:e.reversed,net:e.net,events:e.events});
 }
 return [...rows.values()].sort((a,b)=>Number(b.current)-Number(a.current)||String(a.display_name).localeCompare(String(b.display_name))||String(a.hotel_id).localeCompare(String(b.hotel_id)));
}
function agentPortfolioLabels(){
 return ({ru:{title:'Портфель гостиниц и начисления',current:'Закреплена в QA',historical:'Нет текущего закрепления QA',noLedger:'Нет операций за период',note:'Текущие закрепления показаны на сегодня, начисления — за выбранный период. Исторические начисления сохраняются при снятии закрепления. Отсутствие операций не подтверждает оплату.'},kg:{title:'Мейманканалар портфели жана эсептөөлөр',current:'QA бекитилген',historical:'Учурда QA бекитүүсү жок',noLedger:'Мезгилде операция жок',note:'Учурдагы бекитүүлөр бүгүнкү күнгө, эсептөөлөр тандалган мезгилге көрсөтүлөт. Бекитүү алынганда мурдагы эсептөөлөр сакталат. Операция жоктугу төлөмдү ырастабайт.'},en:{title:'Hotel portfolio and earnings',current:'Currently assigned in QA',historical:'No current QA assignment',noLedger:'No period entries',note:'Current assignments are as of today; earnings are for the selected period. Historical earnings remain after release. No entries do not verify a payment.'}})[state.lang];
}
function agentStatementPanel(r){
 if(r.role!=='SALES_AGENT')return '';
 const l=agentStatementLabels(),p=agentPortfolioLabels(),em=employmentLabels(),a=r.agent_terms||{},h=agentPortfolioRows(r),changes=r.agent_assignment_history||[],employment=r.agent_employment_history||[];
 const count=a.qa_new_assignments_this_month==null?NaN:Number(a.qa_new_assignments_this_month),target=a.monthly_target==null?NaN:Number(a.monthly_target);
 const progress=Number.isSafeInteger(count)&&count>=0&&Number.isSafeInteger(target)&&target>0?'<section class="panel"><h2>'+safe(l.assignmentProgress)+'</h2><div class="grid two">'+kv(l.assignmentProgress,count+' / '+target+' ('+Math.round(count/target*100)+'%)')+kv(l.remaining,Math.max(0,target-count))+'</div><progress max="'+safe(target)+'" value="'+safe(Math.min(count,target))+'"></progress>'+info(l.targetNote,'info')+'</section>':'';
 const summary='<section class="panel"><h2>'+safe(p.title)+'</h2><p>'+safe(r.period_start)+' — '+safe(r.period_end)+'</p>'+info(p.note,'info')+info(l.note,'info')+(h.length?table([t('hotel'),t('status'),t('periodStart'),t('gross'),t('refunds'),t('net'),t('events')],h.map(x=>'<tr><td>'+safe(x.display_name)+'</td><td>'+safe(x.current?p.current:p.historical)+(x.hotel_status?' · '+safe(x.hotel_status):'')+'</td><td>'+safe(x.assigned_at?date(x.assigned_at):'—')+'</td><td>'+money(x.gross,'KGS')+'</td><td>'+money(x.reversed,'KGS')+'</td><td>'+money(x.net,'KGS')+'</td><td>'+safe(x.events?String(x.events):p.noLedger)+'</td></tr>')):empty(t('noData')))+(h.length?'<button type="button" class="outline" data-agent-statement-export="'+safe(JSON.stringify({subject:state.me?.subject_id,period:r.period,start:r.period_start,end:r.period_end,rows:h}))+'">'+safe(l.download)+'</button>':'')+'</section>';
 const assignments='<section class="panel"><h2>'+safe(l.assignmentHistory)+'</h2>'+(changes.length?table([t('hotel'),t('actions'),t('periodStart')],changes.map(x=>'<tr><td>'+safe(x.display_name||x.hotel_id)+'</td><td>'+safe(x.action==='ASSIGN'?l.assigned:l.released)+'</td><td>'+safe(date(x.created_at))+'</td></tr>')):empty(t('noData')))+(r.agent_assignment_history_truncated?info(l.more,'info'):'')+'</section>';
 const work='<section class="panel"><h2>'+safe(l.employmentHistory)+'</h2>'+(employment.length?table([t('skuVersion'),t('status'),t('periodStart')],employment.map(x=>'<tr><td>'+safe(x.revision)+'</td><td>'+safe(x.action==='START'?em.WORKING:em.STOPPED)+'</td><td>'+safe(date(x.created_at))+'</td></tr>')):empty(t('noData')))+(r.agent_employment_history_truncated?info(l.more,'info'):'')+'</section>';
 return progress+summary+assignments+work;
}
function agentTermsPanel(r){
 const a=r.agent_terms,l=assignmentLabels(),h=r.qa_assignments||[];
 if(!a)return '';
 return agentEmploymentSummary(a)+agentForecastPanel(a)+'<section class="panel"><h2>'+safe(l.terms)+'</h2><div class="grid two">'+kv(l.salary,money(a.monthly_salary,'KGS'))+kv(l.connection,money(a.connection_fee,'KGS'))+kv(l.addon,money(a.monthly_addon_fee,'KGS'))+kv(l.target,a.monthly_target)+'</div>'+info(l.eligible,'info')+'</section><section class="panel"><h2>'+safe(l.assigned)+'</h2>'+(h.length?table([t('hotel'),t('status'),t('periodStart')],h.map(x=>'<tr><td>'+safe(x.display_name)+'</td><td>'+safe(commercialStatusLabel(x.status))+'</td><td>'+safe(date(x.assigned_at))+'</td></tr>')):empty(t('noData')))+'</section>';
}
function hotelWorkflowLabels(){
 return ({ru:{title:'Работа с гостиницей',note:'Выберите сохранённое предложение и продолжайте с его текущего этапа. Операции в режиме QA не изменяют доступ к PMS и реальные расчёты.',offer:'Тариф',agreement:'Договор',approval:'Согласование',acceptance:'Подтверждение клиента',activation:'Активация в QA',finance:'Тестовые расчёты',pending:'Ожидает',done:'Готово',createOffer:'Подготовить тариф',openAgreement:'Открыть выбранный договор',createAgreement:'Оформить договор',openPlan:'Перейти к подписке',openFinance:'Открыть журнал договора',openAll:'Все договоры',selectedMissing:'Выбранное предложение отсутствует. Откройте список договоров.',preview:'Предварительный счёт',stage:'Следующее действие',none:'Нет коммерческих предложений. Подготовьте первое предложение для этой гостиницы.',total:'Всего по условиям',name:'Гостиница',status:'Статус карточки',testOnly:'Только QA',notAccepted:'Подтвердите условия договора, чтобы открыть журнал.',noOffer:'Выбранный тариф не готов для оформления договора.'},kg:{title:'Мейманкана менен иштөө',note:'Сакталган сунушту тандап, учурдагы кадамдан улантыңыз. QA аракеттери PMS укуктарын жана чыныгы эсептешүүлөрдү өзгөртпөйт.',offer:'Тариф',agreement:'Келишим',approval:'Макулдашуу',acceptance:'Кардардын ырастоосу',activation:'QA активдештирүү',finance:'Тесттик эсептешүү',pending:'Күтүүдө',done:'Даяр',createOffer:'Тариф даярдоо',openAgreement:'Тандалган келишимди ачуу',createAgreement:'Келишим түзүү',openPlan:'Жазылууга өтүү',openFinance:'Келишимдин журналын ачуу',openAll:'Бардык келишимдер',selectedMissing:'Тандалган сунуш табылган жок. Келишимдердин тизмесин ачыңыз.',preview:'Алдын ала эсеп',stage:'Кийинки аракет',none:'Коммерциялык сунуш жок. Мейманкана үчүн биринчи сунушту даярдаңыз.',total:'Шарттар боюнча жалпы сумма',name:'Мейманкана',status:'Карточканын абалы',testOnly:'QA гана',notAccepted:'Журналды ачуу үчүн келишим шарттарын ырастоо керек.',noOffer:'Тандалган тариф келишим түзүүгө даяр эмес.'},en:{title:'Hotel workflow',note:'Choose a saved offer and continue at its current stage. QA operations do not alter PMS access or real settlement.',offer:'Tariff',agreement:'Agreement',approval:'Internal review',acceptance:'Customer acceptance',activation:'QA activation',finance:'Test settlement',pending:'Pending',done:'Recorded',createOffer:'Prepare tariff',openAgreement:'Open selected agreement',createAgreement:'Prepare agreement',openPlan:'Open subscription',openFinance:'Open agreement journal',openAll:'All agreements',selectedMissing:'Selected offer unavailable. Open the agreement list.',preview:'Invoice preview',stage:'Next action',none:'No commercial offers yet. Prepare the first offer for this hotel.',total:'Contract total',name:'Hotel',status:'Hotel status',testOnly:'QA only',notAccepted:'Accept the agreement terms before opening its journal.',noOffer:'Selected offer is not eligible for agreement creation.'}})[state.lang];
}
async function hotelWorkflowPanel(hotelId){
 const l=hotelWorkflowLabels(),[offers,r,plans]=await Promise.all([
  api('/v1/platform/tariff-packages?hotel_id='+hotelId),
  api('/v1/platform/agreement-drafts?hotel_id='+hotelId),
  api('/v1/platform/subscription-plans?hotel_id='+hotelId)]);
 if(state.hotelId!==hotelId)return '';
 if([offers,r.agreements,r.approvals||[],r.acceptances||[],r.previews||[],plans].some(rows=>!Array.isArray(rows)||rows.some(x=>x.hotel_id!==hotelId)))throw Error(contractBalancesLabels().scope);
 const ordered=offers.filter(x=>x.commercial_policy_version&&x.term_months).sort((a,b)=>b.version-a.version);
 const button=(attribute,value,label)=>'<button type="button" class="outline" '+attribute+'="'+safe(value)+'">'+safe(label)+'</button>';
 const steps=(label,done)=>'<p><strong>'+safe(label)+'</strong> · '+safe(done?l.done:l.pending)+'</p>';
 const rows=ordered.map(o=>{
  const a=r.agreements.find(x=>x.source_offer_id===o.id),approved=Boolean(a&&(r.approvals||[]).some(x=>x.agreement_id===a.id)),accepted=Boolean(a&&(r.acceptances||[]).some(x=>x.agreement_id===a.id)),preview=Boolean(a&&(r.previews||[]).some(x=>x.agreement_version_id===a.id)),plan=a&&plans.find(x=>x.agreement_id===a.id),active=Boolean(plan?.activated_at),f=plan?.test_finance;
  const cancelled=plan?.lifecycle_state==='CANCELLED',life=lifecycleLabels(),m=simulationLabels();
  const next=!a?l.createAgreement:!approved||!accepted||!preview?l.openAgreement:!active||cancelled?l.openPlan:l.openFinance;
  const action=!a||!approved||!accepted||!preview?button('data-agreement-offer',o.id,next):!active||cancelled?button('data-workflow-plan',a.id,next):button('data-workflow-journal',a.id,next);
  return '<article class="panel"><h3>'+safe(packageKindLabel(o.package_kind))+' · v'+safe(o.version)+'</h3><div class="grid two">'+kv(t('period'),o.period_start+' — '+o.period_end_exclusive)+kv(l.total,money((Number(o.subscription_term_total)+Number(o.implementation_total)).toFixed(2),'KGS'))+'</div><div class="grid two">'+steps(l.agreement,Boolean(a))+steps(l.approval,approved)+steps(l.acceptance,accepted)+steps(l.preview,preview)+(active?'<p><strong>'+safe(l.activation)+'</strong> · '+safe(life[plan.lifecycle_state]||qaSubscriptionLabels().recorded)+'</p>':steps(l.activation,false))+(f?'<div>'+kv(l.finance,m.debt+': '+money(f.outstanding,'KGS'))+kv(m.credit,money(f.credit,'KGS'))+(f.unapplied_credit_with_debt?info(subscriptionFinanceLabels().creditWarning,'info'):'')+'</div>':steps(l.finance,false))+'</div><div class="formbar">'+action+(a&&accepted&&next!==l.openFinance?button('data-workflow-journal',a.id,l.openFinance):'')+(a&&next!==l.openAgreement?button('data-agreement-offer',o.id,l.openAgreement):'')+'</div></article>';
 });
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+'<div class="formbar">'+button('data-workflow-offer','new',l.createOffer)+button('data-open-agreements','all',l.openAll)+'</div>'+(rows.join('')||empty(l.none))+'</section>';
}
async function openHotelWorkflow(button,tab){
 const hotel=state.hotelId,agreement=tab==='finance'?button.dataset.workflowJournal:button.dataset.workflowPlan;
 const pending=main.querySelector('#synthetic-journal-open');
 if(pending?.dataset.saving==='true'){pending.querySelector('[role=status]').textContent=contractBalancesLabels().busy;return;}
 state.hotelTab=tab;state.view='hotel';state.agreementOffer=null;
 await render();
 if(state.hotelId!==hotel||state.hotelTab!==tab)return;
 if(tab==='finance'){
  const form=main.querySelector('#synthetic-journal-open');
  if(!form||![...form.elements.agreement_id.options].some(x=>x.value===agreement)){main.insertAdjacentHTML('afterbegin',info(hotelWorkflowLabels().notAccepted,'error'));return;}
  form.elements.agreement_id.value=agreement;await openSyntheticJournal(form);
  if(form.isConnected)form.scrollIntoView({block:'start',behavior:'smooth'});
 }else{
  const row=[...main.querySelectorAll('[data-plan-agreement]')].find(x=>x.dataset.planAgreement===agreement);
  if(row)row.scrollIntoView({block:'center',behavior:'smooth'});
 }
}
function hotelCardTabs(){
 const admin=state.me?.role==='SUPER_ADMIN';
 const sections=[['overview','hotelTabOverview'],['subscription','subscription'],['finance','hotelTabFinance'],['usage','hotelTabUsage']];
 if(admin)sections.push(['relations','hotelTabRelations'],['history','hotelTabHistory']);
 const valid=sections.some(x=>x[0]===state.hotelTab);
 if(!valid)state.hotelTab='overview';
 return '<nav class="toolbar" aria-label="'+safe(t('selected'))+'">'+sections.map(([key,label])=>
   '<button type="button" data-hotel-tab="'+key+'" class="'+(state.hotelTab===key?'primary':'outline')+'" aria-current="'+(state.hotelTab===key?'page':'false')+'">'+safe(t(label))+'</button>').join('')+'</nav>';
}

async function pmsLinkStatusPanel(id){
 const labels=({ru:{title:'Привязка к PMS',NOT_LINKED:'Привязки нет',VERIFIED_RECORD:'Запись подтверждённой привязки',REVIEW_REQUIRED:'Требуется проверка привязки',records:'Записей привязки',trusted:'Доверенных записей',verified:'Дата подтверждения',note:'Статус отражает только сохранённую аттестацию. Живая связь с PMS не подтверждена. Обмен данными, статистика использования и управление модулями отключены.'},kg:{title:'PMS байланышы',NOT_LINKED:'Байланыш жок',VERIFIED_RECORD:'Ырасталган байланыш жазуусу',REVIEW_REQUIRED:'Байланышты текшерүү керек',records:'Байланыш жазуулары',trusted:'Ишенимдүү жазуулар',verified:'Ырастоо күнү',note:'Абалы сакталган аттестацияны гана көрсөтөт. PMS менен жандуу байланыш ырасталган эмес. Маалымат алмашуу, колдонуу статистикасы жана модулдарды башкаруу өчүрүлгөн.'},en:{title:'PMS linkage',NOT_LINKED:'Not linked',VERIFIED_RECORD:'Verified link record',REVIEW_REQUIRED:'Link review required',records:'Link records',trusted:'Trusted records',verified:'Verification date',note:'Status reflects stored attestation only. Live PMS connectivity is unverified. Data exchange, usage statistics and module control remain disabled.'}})[state.lang];
 const subject=state.me?.subject_id,serial=state.serial;
 const r=await api('/v1/platform/pms-link-status?hotel_id='+id);
 if(state.me?.role!=='SUPER_ADMIN'||state.me?.subject_id!==subject||state.hotelId!==id||state.view!=='hotel'||state.serial!==serial)return '';
 if(r.hotel_id!==id||r.mode!=='QA_READ_ONLY'||r.live_connectivity!==null||r.usage_available!==false||r.entitlements_enabled!==false||r.payments_enabled!==false||r.payouts_enabled!==false||!Number.isSafeInteger(r.recorded_links)||!Number.isSafeInteger(r.trusted_links)||r.recorded_links<0||r.trusted_links<0||r.trusted_links>r.recorded_links||r.link_status!==(r.recorded_links===0?'NOT_LINKED':r.recorded_links===1&&r.trusted_links===1?'VERIFIED_RECORD':'REVIEW_REQUIRED'))throw Error(contractBalancesLabels().scope);
 return '<section class="panel"><h2>'+safe(labels.title)+'</h2>'+info(labels.note,'info')+'<div class="grid two">'+kv(t('status'),safe(labels[r.link_status]))+kv(labels.records,r.recorded_links)+kv(labels.trusted,r.trusted_links)+kv(labels.verified,date(r.latest_verified_at))+'</div></section>';
}
async function hotelDetail(){
 const id=state.hotelId;
 if(!/^[0-9a-fA-F-]{36}$/.test(id||'')) return heading(t('noSelected'))+empty(t('noSelected'));
 const tabBar=hotelCardTabs();
 const admin=state.me?.role==='SUPER_ADMIN';
 // The registry is administrator-only; owners receive their hotel scope from /v1/me.
 // Keep individual subscription and invoice authorization on the API.
 const currentHotel=admin?await loadHotelRegistry().then(rows=>rows.find(h=>h.id===id)):null;
 if(admin&&!currentHotel || !admin&&!(state.me?.hotels||[]).includes(id))return heading(t('noSelected'))+empty(t('noSelected'));
 const metadata=heading(t('selected'),currentHotel?currentHotel.name+' · '+commercialStatusLabel(currentHotel.status):id)+tabBar+toolbar()+
  (state.me?.role==='SUPER_ADMIN'&&state.hotelTab==='subscription'&&state.status?.qa_catalog_admin_enabled?'<button type="button" class="outline" data-view="subscription-draft">'+safe(t('configure'))+'</button>':'')+
  (state.me?.role==='SUPER_ADMIN'&&state.hotelTab==='overview'?'<button type="button" class="outline" data-link="'+safe(id)+'">'+safe(t('linkHotel'))+'</button>':'')+
  (state.me?.role==='SUPER_ADMIN'?'<button type="button" class="subtle" data-view="hotels">← '+safe(t('openBack'))+'</button>':'');
 if(state.hotelTab==='history'&&state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled)return metadata+await customerProfilePanel(true).catch(e=>info(e.message,'error'))+await agreementPanel().catch(e=>info(e.message,'error'));
 if(state.hotelTab==='relations'&&state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled)return metadata+await agentAssignmentPanel().catch(e=>info(e.message,'error'))+await agentCommissionReviewPanel().catch(e=>info(e.message,'error'));
 if(state.hotelTab==='usage'&&admin&&state.status?.qa_catalog_admin_enabled)return metadata+await pmsLinkStatusPanel(id).catch(e=>info(e.message,'error'));
 if(['usage','relations','history'].includes(state.hotelTab)){
  return metadata+'<section class="panel spacing-top"><h2>'+
   safe(t(state.hotelTab==='usage'?'hotelTabUsage':state.hotelTab==='relations'?'hotelTabRelations':'hotelTabHistory'))+
   '</h2>'+info(t('hotelTabPending'),'info')+'</section>';
 }
 const [sub,inv]=await Promise.allSettled([api('/v1/hotels/'+id+'/subscription'),api('/v1/hotels/'+id+'/invoices')]);
 const subscription=hotelReadResult(sub,true);
 const invoices=hotelReadResult(inv);
 let draftHistory='';
 if(state.hotelTab==='subscription'&&state.me?.role==='SUPER_ADMIN'&&(state.status?.qa_catalog_read_only_enabled||state.status?.qa_catalog_admin_enabled)){
  try {
   const drafts=await api('/v1/platform/subscription-drafts?hotel_id='+id);
   draftHistory='<section class="panel"><h2>'+safe(t('draftList'))+'</h2>'+
   (drafts.length?table([t('skuVersion'),t('draftTitle'),t('period'),t('status'),t('monthlyEstimate')],
   drafts.map(d=>'<tr><td>v'+safe(d.version)+'</td><td>'+safe(d.title)+'</td>'+
   '<td>'+safe(d.period_start)+' — '+safe(d.period_end)+'</td><td><span class="chip">'+safe(commercialStatusLabel(d.state))+' · '+safe(commercialStatusLabel('OFF'))+'</span></td>'+
   '<td>'+money(d.proposed_monthly_total,d.currency)+'</td></tr>')):empty(t('noDrafts')))+
   '</section>'+info(t('draftOnly'),'info');
   if(state.status?.qa_catalog_admin_enabled){
   const packages=await api('/v1/platform/tariff-packages?hotel_id='+id);
   draftHistory+='<section class="panel"><h2>'+safe(t('packageHistory'))+'</h2>'+
    (packages.length?table([t('packageType'),t('skuVersion'),t('draftTitle'),
     t('packageDiscount'),t('packageTrial'),t('monthlyEstimate'),t('status')],
     packages.map(d=>'<tr><td>'+safe(packageKindLabel(d.package_kind))+'</td><td>v'+safe(d.version)+'</td>'+
     '<td>'+safe(d.title)+'</td><td>'+safe(d.discount_pct)+'%</td>'+
     '<td>'+safe(d.trial_days)+'</td><td>'+money(d.proposed_monthly_total,d.currency)+
     '</td><td>'+safe(commercialStatusLabel(d.state))+
     (d.commercial_policy_version&&d.term_months?'<button type="button" data-agreement-offer="'+safe(d.id)+'">'+
      safe(({ru:'К договору',kg:'Келишимге өтүү',en:'Open agreement'})[state.lang])+'</button>':'')+(d.package_kind==='CUSTOM'?'':' <button type="button" data-publish-template="'+safe(d.id)+'">'+safe(t('publishTemplate'))+'</button>')+'</td></tr>')):empty(t('noDrafts')))+
    '</section>';
   }
  } catch(e){ draftHistory+=info(t('error')+': '+e.message,'error'); }
 }

 const summary='<div class="grid three spacing-top">'+metric(t('planStatus'),subscription?commercialStatusLabel(subscription.status):'—')+
  metric(t('enforcement'),subscription?commercialStatusLabel(subscription.enforcement):'—')+
  metric(t('expires'),date(subscription?.period_end))+'</div>';
 const qaAdmin=state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled;
 let qaPlans=null,qaSummary='';
 if(qaAdmin&&['overview','subscription'].includes(state.hotelTab)){
  try{qaPlans=await api('/v1/platform/subscription-plans?hotel_id='+id);qaSummary=qaSubscriptionSummary(qaPlans);}
  catch(e){qaSummary=info(qaSubscriptionLabels().unavailable+' '+e.message,'error');}
 }
 const subscriptionInfo='<section class="panel"><h2>'+safe(qaAdmin?qaSubscriptionLabels().real:t('subscription'))+'</h2>'+
  (subscription?'<div class="grid three">'+kv(t('periodStart'),date(subscription.period_start))+
  kv(t('periodEnd'),date(subscription.period_end))+kv(t('grace'),date(subscription.grace_until))+
  '</div>':empty(t('noSubscription')))+'</section>';
 const invoicesInfo='<section class="panel"><h2>'+safe(t('invoices'))+'</h2>'+frozenFinanceBadge()+
  (invoices?.length?table([t('invoice'),t('status'),t('total'),t('due')],invoices.map(i=>
   '<tr><td>'+safe(i.number||i.id)+'</td><td><span class="chip">'+safe(commercialStatusLabel(i.status))+
   '</span></td><td>'+money(i.total,i.currency)+'</td><td>'+safe(date(i.due_at))+'</td></tr>')):
   empty(t('noInvoices')))+'</section>';
 if(state.hotelTab==='finance')return metadata+invoicesInfo+(state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled?await contractBalancesPanel(id).catch(e=>info(e.message,'error'))+await invoiceRegistryPanel(id).catch(e=>info(e.message,'error'))+await financeReconciliationPanel().catch(e=>info(e.message,'error'))+await financeSimulationPanel().catch(e=>info(e.message,'error'))+await syntheticJournalPanel().catch(e=>info(e.message,'error')):state.me?.role==='HOTEL_OWNER'&&state.status?.qa_catalog_admin_enabled?await ownerInvoicePreviewPanel().catch(e=>info(e.message,'error')):'')+info(t('warning'),'info');
 if(state.hotelTab==='subscription')return metadata+qaSummary+summary+subscriptionInfo+(state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled?await installationTrialPanel().catch(e=>info(e.message,'error'))+await commercialHotelOfferForm().catch(e=>info(e.message,'error'))+await subscriptionPlanPanel(qaPlans).catch(e=>info(e.message,'error'))+'<button type="button" class="outline" data-open-agreements>'+safe(({ru:'Перейти к договорам',kg:'Келишимдерге өтүү',en:'Open agreements'})[state.lang])+'</button>':state.me?.role==='HOTEL_OWNER'&&state.status?.qa_catalog_admin_enabled?await customerAcceptancePanel().catch(e=>info(e.message,'error')):'')+draftHistory+info(t('draftOnly'),'info');
 return metadata+await hotelNameForm(id,currentHotel)+(state.me?.role==='SUPER_ADMIN'&&state.status?.qa_catalog_admin_enabled?await customerProfilePanel().catch(e=>info(e.message,'error'))+await hotelWorkflowPanel(id).catch(e=>info(e.message,'error')):'')+qaSummary+summary+subscriptionInfo+info(t('warning'),'info');
}


async function commercialPolicyPanel(){
 const labels={ru:{title:'Утверждённые тарифы',note:'Коммерческие цены. Техническая доступность модулей проверяется отдельно.',setup:'Внедрение',trial:'Пробный период (дней)',term:'Месяцев',discount:'Скидка'},kg:{title:'Бекитилген тарифтер',note:'Коммерциялык баалар. Модулдардын техникалык жеткиликтүүлүгү өзүнчө текшерилет.',setup:'Орнотуу',trial:'Сыноо мезгили (күн)',term:'Ай',discount:'Арзандатуу'},en:{title:'Approved tariffs',note:'Commercial prices. Technical module availability is verified separately.',setup:'Implementation',trial:'Trial (days)',term:'Months',discount:'Discount'}};
 const l=labels[state.lang]||labels.ru;
 const edit={ru:'Изменить коммерческую цену',kg:'Коммерциялык бааны өзгөртүү',en:'Edit commercial price'}[state.lang]||'Изменить коммерческую цену';
 try{
  const r=await api('/v1/platform/commercial-policy'),p=r.policy;
  return '<section class="panel spacing-top"><h2>'+safe(l.title)+' · v'+safe(r.version)+'</h2>'+commercialPackageContents(p)+
   table([t('packageType'),t('price')],Object.entries(p.monthly_packages).map(([k,v])=>'<tr><td>'+safe(packageKindLabel(k))+'</td><td>'+money(v.price??v.base_price,p.currency)+'</td></tr>'))+
   '<h3>'+safe(t('features'))+'</h3>'+table([t('sku'),t('price')],Object.entries(p.module_monthly_prices).map(([k,v])=>'<tr><td>'+safe(commercialModuleLabel(k))+'</td><td>'+money(v,p.currency)+'</td></tr>'))+
   '<form id="commercial-price-form" class="admin-form"><h3>'+safe(edit)+'</h3><input type="hidden" name="expected_version" value="'+safe(r.version)+'"><label>'+safe(t('sku'))+'<select name="item">'+['BASE','BUSINESS','PREMIUM'].map(k=>'<option value="PACKAGE:'+safe(k)+'">'+safe(packageKindLabel(k))+'</option>').join('')+Object.keys(p.module_monthly_prices).map(k=>'<option value="MODULE:'+safe(k)+'">'+safe(commercialModuleLabel(k))+'</option>').join('')+'</select></label><label>'+safe(t('price'))+'<input name="monthly_price" type="number" min="0.01" max="999999999999.99" step="0.01" required></label><button type="submit" class="primary">'+safe(t('savePlanned'))+'</button><div role="status" aria-live="polite"></div></form>'+ 
   table([l.term,l.discount],Object.entries(p.term_discounts_pct).map(([k,v])=>'<tr><td>'+safe(k)+'</td><td>'+safe(v)+'%</td></tr>'))+
   '<div class="grid two">'+kv(l.setup,money(p.implementation_fee,p.currency))+kv(l.trial,p.trial.calendar_days)+'</div>'+info(l.note,'info')+'</section>';
 }catch(e){return '<section class="panel">'+info(t('error')+': '+e.message,'error')+'</section>';}
}

async function catalog(){
 if(state.me?.role==='SUPER_ADMIN'&&(state.status?.qa_catalog_read_only_enabled||state.status?.qa_catalog_admin_enabled)){
  const items=await api('/v1/platform/catalog');
  state.catalogItems=items;
  const priceLabels=({ru:{current:'Действующая цена',scheduled:'Последняя версия цены'},kg:{current:'Учурдагы баа',scheduled:'Баанын акыркы версиясы'},en:{current:'Current price',scheduled:'Latest price version'}})[state.lang]||{current:'Действующая цена',scheduled:'Последняя версия цены'};
  return heading(t('adminCatalog'),t('helpQa'))+toolbar()+adminCatalogButtons()+(state.status?.qa_catalog_admin_enabled?await commercialPolicyPanel()+await launchOfferPanel().catch(e=>info(e.message,'error')):'')+
    '<div class="grid three">'+metric(({ru:'Технические SKU в реестре',kg:'Реестрдеги техникалык SKU',en:'Registered technical SKUs'})[state.lang],items.length,'cyan-text')+
    metric(t('currency'),'KGS')+'</div>'+
    '<section class="panel">'+(items.length?table([t('sku'),t('skuTitle'),t('status'),priceLabels.current,priceLabels.scheduled,t('actions')],
      items.map(i=>'<tr><td>'+safe(i.sku)+'</td><td>'+safe(i.name)+'</td>'+
       '<td><span class="chip">'+safe(commercialStatusLabel(i.status))+'</span></td>'+
       '<td>'+safe(i.current_price?money(i.current_price.monthly_price,i.current_price.currency):'—')+'</td>'+
       '<td>'+safe(i.latest_price?money(i.latest_price.monthly_price,i.latest_price.currency):'—')+(i.latest_price?.valid_from?' · '+safe(date(i.latest_price.valid_from)):'')+'</td>'+
       '<td>'+(state.status?.qa_catalog_admin_enabled?'<button type="button" class="subtle" data-sku-price="'+safe(i.sku)+'">'+safe(t('newPrice'))+'</button> / ':'')+
       '<button type="button" class="subtle" data-sku-versions="'+safe(i.sku)+'">'+safe(t('openHistory'))+'</button></td></tr>'
      )):empty(t('noCatalog')))+'</section>'+info(t('notPublished'),'info');
 }
 const items=await api('/v1/catalog');
 return heading(t('features'),t('helpQa'))+toolbar()+'<div class="grid three">'+metric(t('activeSku'),items.length,'cyan-text')+metric(t('currency'),'KGS')+'</div>'+
 '<section class="panel">'+(items.length?table([t('sku'),t('features'),t('price'),t('status')],items.map(i=>'<tr><td>'+safe(i.sku)+'</td><td>'+safe(i.name)+'</td><td>'+money(i.monthly_list_price,i.currency)+'</td><td><span class="chip">v'+safe(i.price_version)+'</span></td></tr>')):empty(t('noCatalog')))+'</section>';
}
function earningsSummary(o){return (o.groups?.length?table([t('groups'),t('gross'),t('refunds'),t('net')],o.groups.map(g=>'<tr><td>'+safe(g.role)+'</td><td>'+money(g.accrued_gross_kg)+'</td><td>'+money(g.reversed_kg)+'</td><td>'+money(g.net_accrued_kg)+'</td></tr>')):empty(t('noPartners')))+info(qaFinancialProvenance('QA_ONLY_NOT_BANK_RECONCILED'),'info')}
function investorPlanLabels(){
 return ({ru:{title:'Инвестиционные предложения',create:'Сохранить новую версию',capital:'Сумма вклада по предложению',share:'Доля подписочной выручки',bonus:'Дополнительный срок после возврата (мес.)',hotels:'Гостиницы по предложению',note:'Черновик условий, не подписанный договор. Проценты только от подписочной выручки закреплённых гостиниц. Получение вклада и возврат средств не подтверждены.',received:'Получение вклада',repaid:'Возврат вклада',unknown:'Не подтверждено',choose:'Выберите гостиницы',draft:'Черновик'},kg:{title:'Инвестициялык сунуштар',create:'Жаңы версияны сактоо',capital:'Сунуштагы салымдын суммасы',share:'Жазылуу кирешесинин үлүшү',bonus:'Салым кайтарылгандан кийинки кошумча мөөнөт (ай)',hotels:'Сунуштагы мейманканалар',note:'Бул шарттардын долбоору, кол коюлган келишим эмес. Үлүш бекитилген мейманканалардын жазылуу кирешесинен гана. Салым жана кайтарым ырасталган жок.',received:'Салымдын түшүшү',repaid:'Салымды кайтаруу',unknown:'Ырасталган жок',choose:'Мейманканаларды тандаңыз',draft:'Долбоор'},en:{title:'Investment proposals',create:'Save new version',capital:'Proposed principal',share:'Share of subscription revenue',bonus:'Additional term after repayment (months)',hotels:'Hotels in proposal',note:'Draft terms, not a signed contract. Share applies only to subscription revenue from assigned hotels. Principal receipt and repayment are unverified.',received:'Principal received',repaid:'Principal repaid',unknown:'Not verified',choose:'Select hotels',draft:'Draft'}})[state.lang];
}
function investorPlanTable(plans,investors=[]){
 const l=investorPlanLabels();
 return plans.length?table([t('investor'),t('skuVersion'),l.capital,l.share,l.bonus,l.hotels,t('status')],plans.map(p=>'<tr><td>'+safe(investors.find(i=>i.id===p.investor_id)?.platform_subject_id||p.investor_id)+'</td><td>'+safe(p.revision)+'</td><td>'+money(p.principal,'KGS')+'</td><td>'+safe(p.share_bps/100)+'%</td><td>'+safe(p.bonus_months)+'</td><td>'+safe((p.hotels||[]).map(h=>h.hotel_name_snapshot).join(', '))+'</td><td>'+safe(Number(p.test_journal?.received)>0?investorPlanControlLabels().funded:l.draft)+'</td></tr>')):empty(t('noData'));
}
function investorJournalLabels(){
 return ({ru:{title:'Инвестиционный журнал QA',note:'Только тестовые операции. Месячная выручка вводится вручную за завершённый месяц, без налогов, внедрения и возвратов. Реальные выплаты не выполняются.',TEST_CONTRIBUTION:'Тестовый взнос',MONTHLY_REVENUE:'Тестовая подписочная выручка',TEST_PAYOUT:'Тестовая выплата',ref:'Основание / номер документа',month:'Месяц',save:'Сохранить операцию',limit:'Лимит выплаты',available:'Доступно в тесте',remaining:'Остаток вклада',bonus:'Бонусные выплаты',bonusPeriod:'Бонусный период',noFunds:'Тестовый взнос не зарегистрирован'},kg:{title:'Инвестициялык QA журналы',note:'Тесттик операциялар гана. Аяктаган айдын жазылуу кирешеси кол менен киргизилет; салыктар, орнотуу жана кайтаруулар кошулбайт. Чыныгы төлөм жүргүзүлбөйт.',TEST_CONTRIBUTION:'Тесттик салым',MONTHLY_REVENUE:'Тесттик жазылуу кирешеси',TEST_PAYOUT:'Тесттик төлөм',ref:'Документтин негизи / номери',month:'Ай',save:'Операцияны сактоо',limit:'Төлөм чеги',available:'Тестте жеткиликтүү',remaining:'Салымдын калдыгы',bonus:'Бонус төлөмдөрү',bonusPeriod:'Бонус мөөнөтү',noFunds:'Тесттик салым катталган жок'},en:{title:'QA investment journal',note:'Synthetic events only. Manually enter completed-month net subscription revenue excluding taxes, setup and refunds. No actual payout is executed.',TEST_CONTRIBUTION:'Test contribution',MONTHLY_REVENUE:'Test subscription revenue',TEST_PAYOUT:'Test payout',ref:'Evidence / document reference',month:'Month',save:'Save event',limit:'Payout limit',available:'Test amount available',remaining:'Principal remaining',bonus:'Bonus payouts',bonusPeriod:'Bonus term',noFunds:'No test contribution recorded'}})[state.lang];
}
function investorMonth(value){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit'}).formatToParts(new Date(value));
 return parts.find(p=>p.type==='year').value+'-'+parts.find(p=>p.type==='month').value;
}
function shiftInvestorMonth(value,delta){
 const [year,month]=value.split('-').map(Number),n=year*12+month-1+delta;
 return String(Math.floor(n/12)).padStart(4,'0')+'-'+String(n%12+1).padStart(2,'0');
}
function investorNextEvent(plan,plans,investors,todayMonth){
 const j=plan.test_journal;
 if(!j||j.revision>=1000)return null;
 if(Number(j.received)<=0){
  if(j.revision!==0||investors.find(i=>i.id===plan.investor_id)?.status!=='ACTIVE'||plans.some(p=>p.investor_id===plan.investor_id&&(p.revision>plan.revision||Number(p.test_journal?.received)>0)))return null;
  return {action:'TEST_CONTRIBUTION',amount:String(plan.principal)};
 }
 const current=j.months.at(-1);
 if(current&&Number(current.available)>0)return {action:'TEST_PAYOUT',amount:current.available,min:current.month.slice(0,7),max:current.month.slice(0,7)};
 const contribution=j.events.find(e=>e.action==='TEST_CONTRIBUTION');
 if(!contribution)return null;
 const from=investorMonth(contribution.created_at);
 const min=current?shiftInvestorMonth(current.month.slice(0,7),1):from;
 let max=shiftInvestorMonth(todayMonth,-1);
 if(j.bonus_end_exclusive){const bonusMax=shiftInvestorMonth(j.bonus_end_exclusive.slice(0,7),-1);if(bonusMax<max)max=bonusMax;}
 return min<=max?{action:'MONTHLY_REVENUE',amount:'0',min,max}:null;
}
function investorJournalPanel(plans,admin=false,investors=[]){
 const l=investorJournalLabels(),p=projectionLabels(),today=investorMonth(new Date());
 const unavailable=({ru:'Нет доступной операции за завершённый месяц или по текущему предложению.',kg:'Аяктаган ай же учурдагы сунуш боюнча жеткиликтүү операция жок.',en:'No available operation for a completed month or current proposal.'})[state.lang];
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(plans.map(plan=>{
  const j=plan.test_journal;if(!j)return '';
  const funded=Number(j.received)>0,next=admin?investorNextEvent(plan,plans,investors,today):null;
  const form=next?'<form class="investor-finance-form admin-form" data-plan="'+safe(plan.id)+'" data-revision="'+safe(j.revision)+'" data-action="'+safe(next.action)+'" data-limit="'+safe(next.amount)+'"><label>'+safe(t('actions'))+'<select name="action"><option value="'+safe(next.action)+'">'+safe(l[next.action])+'</option></select></label><label>'+safe(t('total'))+'<input name="amount" inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,11})([.][0-9]{1,2})?" maxlength="15" value="'+safe(next.amount)+'" '+(next.action==='TEST_CONTRIBUTION'?'readonly ':'')+'required></label>'+(next.min?'<label>'+safe(l.month)+'<input type="month" name="month" min="'+safe(next.min)+'" max="'+safe(next.max)+'" value="'+safe(next.min)+'" required></label>':'')+'<label>'+safe(l.ref)+'<input name="reference" maxlength="500" required></label><button class="outline" type="submit">'+safe(l.save)+'</button><div role="status"></div></form>':admin?info(unavailable,'info'):'';
  return '<article><h3>'+safe(plan.investor_id.slice(0,8))+' · v'+safe(plan.revision)+'</h3><div class="grid two">'+kv(l.TEST_CONTRIBUTION,money(j.received,'KGS'))+kv(p.repaid,money(j.repaid,'KGS'))+kv(l.remaining,funded?money(j.remaining,'KGS'):l.noFunds)+kv(l.bonus,money(j.bonus_paid,'KGS'))+kv(l.bonusPeriod,j.bonus_start?j.bonus_start+' — '+j.bonus_end_exclusive:'—')+'</div>'+
 (j.months.length?table([l.month,t('status'),l.MONTHLY_REVENUE,l.limit,l.TEST_PAYOUT,l.available],j.months.map(x=>'<tr><td>'+safe(x.month)+'</td><td>'+safe(p[x.stage])+'</td>'+['revenue','limit','paid','available'].map(k=>'<td>'+money(x[k],'KGS')+'</td>').join('')+'</tr>')):'')+
 (j.events.length?table([t('skuVersion'),t('actions'),l.month,t('total'),l.ref],j.events.map(e=>'<tr><td>'+safe(e.revision)+'</td><td>'+safe(l[e.action])+'</td><td>'+safe(e.month_start||'—')+'</td><td>'+money(e.amount,'KGS')+'</td><td>'+safe(e.reference)+'</td></tr>')):empty(t('noData')))+form+'</article>';
 }).join('')||empty(t('noData')))+'</section>';
}
async function saveInvestorFinance(form){
 const b=form.querySelector('button'),status=form.querySelector('[role=status]'),subject=state.me?.subject_id,plan=form.dataset.plan,revision=Number(form.dataset.revision??NaN);
 const current=()=>form.isConnected&&state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&!!subject&&state.me?.subject_id===subject;
 if(b.disabled||!current())return;
 const d=new FormData(form),action=String(d.get('action')),amount=String(d.get('amount')).trim(),cents=partnerAmountCents(amount),limit=partnerAmountCents(form.dataset.limit),month=String(d.get('month')||''),field=form.elements.month;
 const invalid=({ru:'Проверьте сумму, основание и допустимый месяц операции.',kg:'Сумманы, негизди жана операциянын уруксат берилген айын текшериңиз.',en:'Check the amount, reference and permitted operation month.'})[state.lang],reference=String(d.get('reference')||'').trim();
 if(!plan||!String(form.dataset.revision??'').trim()||!Number.isInteger(revision)||revision<0||revision>999||!reference||reference.length>500||action!==form.dataset.action||cents===null||!['TEST_CONTRIBUTION','MONTHLY_REVENUE','TEST_PAYOUT'].includes(action)||(action==='TEST_CONTRIBUTION'&&(cents!==limit||cents<=0n))||(action==='TEST_PAYOUT'&&(limit===null||cents<=0n||cents>limit))||(action!=='TEST_CONTRIBUTION'&&(!field||!/^\d{4}-\d{2}$/.test(month)||month<field.min||month>field.max))){status.textContent=invalid;return;}
 b.disabled=true;
 try{const month_start=action==='TEST_CONTRIBUTION'?null:month+'-01',result=await saveQaCatalogAction('investor-financial-events',{plan_id:plan,expected_revision:revision,action,amount,month_start,reference});if(!current())return;
 if(result?.plan_id!==plan||result.revision!==revision+1||result.action!==action||result.month_start!==month_start||result.payouts_enabled!==false||partnerAmountCents(result.amount)!==cents||result.reference!==reference)throw Error(contractBalancesLabels().scope);
 await render();}
 catch(e){if(current())status.textContent=e.message;}finally{if(current())b.disabled=false;}
}
function investorPlanChoices(r){
 const latest=new Map(),funded=new Set();
 for(const p of r.plans){
  if(Number(p.test_journal?.received)>0)funded.add(p.investor_id);
  if(!latest.has(p.investor_id)||latest.get(p.investor_id).revision<p.revision)latest.set(p.investor_id,p);
 }
 const reserved=new Map();
 for(const [id,p] of latest)for(const h of p.hotels||[])reserved.set(h.hotel_id,id);
 return {eligible:r.investors.filter(i=>i.status==='ACTIVE'&&!funded.has(i.id)).map(i=>({...i,revision:latest.get(i.id)?.revision||0})),reserved};
}
function investorPlanControlLabels(){
 return ({ru:{unavailable:'Нет активных инвесторов без зарегистрированного тестового вклада или доступных гостиниц.',reserved:'Закреплена за другим инвестором',invalid:'Выберите доступного инвестора и от 1 до 50 незакреплённых за другими инвесторами гостиниц.',funded:'Тестовый вклад зарегистрирован — замена предложения недоступна'},kg:{unavailable:'Тесттик салымы катталбаган активдүү инвесторлор же жеткиликтүү мейманканалар жок.',reserved:'Башка инвесторго бекитилген',invalid:'Жеткиликтүү инвесторду жана башка инвесторго бекитилбеген 1–50 мейманкананы тандаңыз.',funded:'Тесттик салым катталган — сунушту алмаштыруу мүмкүн эмес'},en:{unavailable:'No active investors without a recorded test contribution, or no available hotels.',reserved:'Assigned to another investor',invalid:'Select an eligible investor and 1–50 hotels not assigned to other investors.',funded:'Test contribution recorded — proposal replacement unavailable'}})[state.lang];
}
function refreshInvestorPlanHotels(form){
 const id=form.elements.investor_id.value;
 for(const box of form.querySelectorAll('input[name=hotel_ids]')){
  box.disabled=Boolean(box.dataset.reservedBy&&box.dataset.reservedBy!==id);
  if(box.disabled)box.checked=false;
  const label=box.closest('label');
  if(label)label.title=box.disabled?investorPlanControlLabels().reserved:'';
 }
}
async function investorPlanAdminPanel(){
 const l=investorPlanLabels(),r=await api('/v1/platform/investor-plans'),{eligible:active,reserved}=investorPlanChoices(r);
 const first=active[0]?.id;
 const form=active.length&&r.hotels.length?'<form id="investor-plan-form" class="admin-form"><label>'+safe(t('investor'))+'<select name="investor_id">'+active.map(i=>'<option value="'+safe(i.id)+'" data-revision="'+safe(i.revision)+'">'+safe(i.platform_subject_id)+'</option>').join('')+'</select></label><label>'+safe(l.capital)+'<select name="principal_kg">'+[[150000,25],[250000,35],[400000,50]].map(([v,share])=>'<option value="'+v+'">'+money(v,'KGS')+' · '+share+'%</option>').join('')+'</select></label><fieldset><legend>'+safe(l.hotels)+'</legend>'+r.hotels.map(h=>{const owner=reserved.get(h.id)||'',blocked=Boolean(owner&&owner!==first);return '<label class="check-row"'+(blocked?' title="'+safe(investorPlanControlLabels().reserved)+'"':'')+'><input type="checkbox" name="hotel_ids" value="'+safe(h.id)+'" data-reserved-by="'+safe(owner)+'"'+(blocked?' disabled':'')+'>'+safe(h.display_name)+'</label>';}).join('')+'</fieldset><button type="submit" class="primary">'+safe(l.create)+'</button><div role="status"></div></form>':info(investorPlanControlLabels().unavailable,'info');
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+participantRosterSummary(r.investors,'investors')+form+investorPlanTable(r.plans,r.investors)+'</section>'+investmentProjectionPanel(r.plans,true)+investorJournalPanel(r.plans,true,r.investors);
}
async function saveInvestorPlan(form){
 const b=form.querySelector('button'),status=form.querySelector('[role=status]'),subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&!!subject&&state.me?.subject_id===subject;
 if(b.disabled||!current())return;
 const d=new FormData(form),id=String(d.get('investor_id')),hotel_ids=d.getAll('hotel_ids'),option=form.elements.investor_id.selectedOptions[0],revision=Number(option?.dataset.revision??NaN),principal=Number(d.get('principal_kg'));
 const allowed=new Set([...form.querySelectorAll('input[name=hotel_ids]')].filter(x=>!x.disabled&&(!x.dataset.reservedBy||x.dataset.reservedBy===id)).map(x=>x.value));
 if(!option||option.value!==id||!String(option.dataset.revision??'').trim()||!Number.isInteger(revision)||revision<0||revision>2147483646||![150000,250000,400000].includes(principal)||!hotel_ids.length||hotel_ids.length>50||new Set(hotel_ids).size!==hotel_ids.length||hotel_ids.some(h=>!allowed.has(h))){status.textContent=investorPlanControlLabels().invalid;return;}
 b.disabled=true;
 try{const result=await saveQaCatalogAction('investor-plans',{investor_id:id,expected_revision:revision,principal_kg:principal,hotel_ids});if(!current())return;
 if(!result?.id||result.investor_id!==id||result.revision!==revision+1||partnerAmountCents(result.principal)!==BigInt(principal)*100n||result.share_bps!==({150000:2500,250000:3500,400000:5000})[principal]||result.payouts_enabled!==false||!Array.isArray(result.hotels)||result.hotels.length!==hotel_ids.length||new Set(result.hotels.map(h=>h.hotel_id)).size!==hotel_ids.length||result.hotels.some(h=>!hotel_ids.includes(h.hotel_id)||h.investor_id!==id||h.plan_id!==result.id))throw Error(contractBalancesLabels().scope);
 await render();}catch(e){if(current())status.textContent=e.message;}finally{if(current())b.disabled=false;}
}
function projectionLabels(){
 return ({ru:{title:'Прогноз возврата инвестиции',note:'Сценарий: постоянная ежемесячная выручка закреплённых гостиниц без налогов и возвратов, выплаты в конце месяца. Не подтверждённые выплаты. Горизонт 120 месяцев.',revenue:'Подписочная выручка в месяц (сом)',start:'Месяц начала сценария',elapsed:'Месяцев прошло',calculate:'Рассчитать',monthly:'Доля в месяц',repaid:'Прогноз возврата',remaining:'Прогноз остатка вклада',bonus:'Прогноз бонусного дохода',total:'Всего по сценарию',date:'Предполагаемый возврат вклада',bonusPeriod:'Бонусный период (конец не включён)',RETURN:'Возврат вклада',BONUS:'Бонусный период',ENDED:'Сценарий завершён',unknown:'За пределами горизонта / не определено'},kg:{title:'Инвестицияны кайтаруу болжолу',note:'Сценарий: бекитилген мейманканалардын туруктуу айлык кирешеси, салыктарсыз жана кайтарууларсыз, айдын аягында төлөм. Ырасталган төлөм эмес. 120 ай.',revenue:'Айлык жазылуу кирешеси (сом)',start:'Сценарий башталган ай',elapsed:'Өткөн айлар',calculate:'Эсептөө',monthly:'Айлык үлүш',repaid:'Кайтаруу болжолу',remaining:'Салымдын калган суммасы',bonus:'Бонус кирешесинин болжолу',total:'Сценарий боюнча жалпы сумма',date:'Салым кайтарылуучу болжолдуу күн',bonusPeriod:'Бонус мөөнөтү (аягы кирбейт)',RETURN:'Салымды кайтаруу',BONUS:'Бонус мөөнөтү',ENDED:'Сценарий аяктады',unknown:'Мөөнөттөн тышкары / белгисиз'},en:{title:'Investment repayment forecast',note:'Scenario: constant monthly assigned-hotel subscription revenue excluding taxes and refunds, paid at month end. No verified payouts. 120-month horizon.',revenue:'Monthly subscription revenue (KGS)',start:'Scenario start month',elapsed:'Months elapsed',calculate:'Calculate',monthly:'Monthly share',repaid:'Projected principal repaid',remaining:'Projected principal remaining',bonus:'Projected bonus income',total:'Scenario total',date:'Estimated repayment date',bonusPeriod:'Bonus term (end exclusive)',RETURN:'Principal repayment',BONUS:'Bonus period',ENDED:'Scenario ended',unknown:'Outside horizon / unknown'}})[state.lang];
}
function investmentProjectionPanel(plans,admin=false){
 if(!plans.length)return '';
 const l=projectionLabels(),month=dateValue(0).slice(0,7);
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+'<form class="investment-projection-form admin-form" data-admin="'+(admin?'1':'0')+'"><label>'+safe(t('skuVersion'))+'<select name="plan_id">'+plans.map(p=>'<option value="'+safe(p.id)+'">'+safe(p.investor_id.slice(0,8))+' · v'+safe(p.revision)+' · '+money(p.principal,'KGS')+' · '+safe(p.share_bps/100)+'%</option>').join('')+'</select></label><label>'+safe(l.revenue)+'<input name="monthly_revenue" inputmode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" maxlength="15" value="0" required></label><label>'+safe(l.start)+'<input name="start_month" type="month" min="2000-01" max="2090-12" value="'+safe(month)+'" required></label><label>'+safe(l.elapsed)+'<input name="elapsed_months" type="number" min="0" max="120" step="1" value="0" required></label><button type="submit" class="primary">'+safe(l.calculate)+'</button><div role="status" aria-live="polite"></div></form></section>';
}
function investorScheduleLabels(){
 return ({ru:{title:'Помесячный график · прогноз',month:'Месяц',share:'Расчётная доля',principal:'Возврат вклада',bonus:'Бонус',remaining:'Остаток вклада',cumulative:'Всего по сценарию',passed:'В пределах выбранного периода',future:'Будущий прогноз',export:'Экспорт графика CSV',note:'Это сценарий на постоянной выручке, а не история выплат. В месяце покрытия возврат ограничен остатком вклада; затем три полных бонусных месяца.'},kg:{title:'Айлык график · болжол',month:'Ай',share:'Эсептик үлүш',principal:'Салымды кайтаруу',bonus:'Бонус',remaining:'Салымдын калдыгы',cumulative:'Сценарий боюнча жалпы сумма',passed:'Тандалган мөөнөттө',future:'Келечектеги болжол',export:'CSV графигин экспорттоо',note:'Бул туруктуу киреше сценарийи, төлөм тарыхы эмес. Салымды жабуу айында калдык менен чектелет, андан кийин үч толук бонус айы.'},en:{title:'Monthly forecast schedule',month:'Month',share:'Calculated share',principal:'Principal repayment',bonus:'Bonus',remaining:'Principal remaining',cumulative:'Scenario cumulative total',passed:'Within selected elapsed period',future:'Future projection',export:'Export schedule CSV',note:'Constant-revenue scenario, not payment history. The final principal payment is capped at the balance; three full bonus months follow.'}})[state.lang];
}
function investorSchedule(r,scenario){
 const l=investorScheduleLabels(),p=projectionLabels(),rows=r.schedule||[];
 if(!rows.length)return '';
 return '<section class="panel"><h3>'+safe(l.title)+'</h3>'+info(l.note,'info')+'<button type="button" class="outline" data-investor-schedule-export="'+safe(JSON.stringify({subject:state.me?.subject_id,role:state.me?.role,view:state.view,period:state.period,scenario,rows}))+'">'+safe(l.export)+'</button><details><summary>'+safe(l.title)+' ('+rows.length+')</summary>'+table([l.month,t('status'),l.share,l.principal,l.bonus,l.remaining,l.cumulative],rows.map(x=>'<tr><td>'+safe(x.month)+'</td><td>'+safe(p[x.stage])+' · '+safe(x.within_elapsed_scenario?l.passed:l.future)+'</td>'+['share_before_cap','principal_payment','bonus_payment','principal_remaining','cumulative_received'].map(k=>'<td>'+money(x[k],'KGS')+'</td>').join('')+'</tr>'))+'</details></section>';
}
async function runInvestmentProjection(form){
 const l=projectionLabels(),d=new FormData(form),b=form.querySelector('button'),out=form.querySelector('[role=status]'),admin=form.dataset.admin==='1',role=admin?'SUPER_ADMIN':'INVESTOR',subject=state.me?.subject_id,view=admin?'obligations':'earnings';
 const fields=['plan_id','monthly_revenue','start_month','elapsed_months'],scenario=Object.fromEntries(fields.map(k=>[k,String(d.get(k))])),period=state.period;
 const current=()=>form.isConnected&&state.view===view&&state.me?.role===role&&state.me?.subject_id===subject&&state.period===period;
 const scenarioMatches=()=>fields.every(k=>String(form.elements[k].value)===scenario[k]);
 if(b.disabled||!current()||!form.reportValidity())return;
 b.disabled=true;out.textContent='';
 try{
  const params=new URLSearchParams({...scenario,start_month:scenario.start_month+'-01'});
  const r=await api((form.dataset.admin==='1'?'/v1/platform':'/v1/partner/me')+'/investment-projection?'+params.toString());
  if(!current()||!scenarioMatches())return;
  if(r.mode!=='FORECAST_ONLY'||r.currency!=='KGS'||r.payouts_enabled!==false||r.actual_principal_repaid!==null||r.plan_id!==scenario.plan_id||!Array.isArray(r.schedule))throw Error(contractBalancesLabels().scope);
  out.innerHTML='<div class="grid two">'+kv(t('status'),l[r.stage])+kv(l.monthly,money(r.monthly_share,'KGS'))+kv(l.repaid,money(r.projected_principal_repaid,'KGS'))+kv(l.remaining,money(r.projected_principal_remaining,'KGS'))+kv(l.bonus,money(r.projected_bonus_paid,'KGS'))+kv(l.total,money(r.projected_total_received,'KGS'))+kv(l.date,r.projected_repayment_date||l.unknown)+kv(l.bonusPeriod,r.bonus_start?r.bonus_start+' — '+r.bonus_end_exclusive:l.unknown)+'</div>'+investorSchedule(r,scenario);
 }catch(e){if(current())out.textContent=e.message;}finally{if(form.isConnected)b.disabled=false;}
}
function investorPeriodRows(r){
 if(r.role!=='INVESTOR'||r.currency!=='KGS'||r.actual_paid_kg!==null||r.outstanding_payable_kg!==null||r.data_provenance!=='QA_ONLY_NOT_BANK_RECONCILED'||!Array.isArray(r.investment_plans)||!/^\d{4}-\d{2}-\d{2}$/.test(r.period_start||'')||!/^\d{4}-\d{2}-\d{2}$/.test(r.period_end||'')||r.period_start>r.period_end)throw Error('INVALID_INVESTOR_STATEMENT');
 const keys=['opening','contribution','repaid','bonus','recorded_monthly_revenue','closing'];
 const total=Object.fromEntries(keys.map(k=>[k,0n]));let events=0;
 const ids=new Set(),rows=r.investment_plans.map(p=>{
  const j=p.period_statement;
  if(!p.id||ids.has(p.id)||!j||j.mode!=='SYNTHETIC_ONLY'||j.payouts_enabled!==false||j.actual_paid!==null||j.period_start!==r.period_start||j.period_end!==r.period_end||!Number.isSafeInteger(j.events)||j.events<0)throw Error('INVALID_INVESTOR_STATEMENT');
  ids.add(p.id);
  const a=Object.fromEntries(keys.map(k=>[k,partnerAmountCents(j[k],true)])),principal=partnerAmountCents(p.principal,true);
  if(keys.some(k=>a[k]===null)||principal===null||a.opening+a.contribution-a.repaid!==a.closing||a.opening+a.contribution>principal)throw Error('INVALID_INVESTOR_STATEMENT');
  for(const k of keys)total[k]+=a[k];events+=j.events;
  return {id:p.id,revision:p.revision,principal:p.principal,...Object.fromEntries(keys.map(k=>[k,partnerCentsText(a[k])])),events:j.events};
 });
 return {start:r.period_start,end:r.period_end,period:r.period,rows,events,...Object.fromEntries(keys.map(k=>[k,partnerCentsText(total[k])]))};
}
function investorPeriodLabels(){
 return ({ru:{title:'Движение инвестиционного капитала за период',opening:'Входящий остаток вклада QA',contribution:'Тестовый вклад',repaid:'Возврат капитала QA',bonus:'Бонусные выплаты QA',recorded_monthly_revenue:'Записанная месячная выручка QA',closing:'Исходящий остаток вклада QA',note:'Период определяется датой записи операций в Бишкеке, а не месяцем, за который внесена выручка. Отчёт отражает тестовые движения, не банковские выплаты.'},kg:{title:'Мезгил боюнча инвестициялык капиталдын кыймылы',opening:'QA салымдын баштапкы калдыгы',contribution:'Тесттик салым',repaid:'QA капиталды кайтаруу',bonus:'QA бонус төлөмдөрү',recorded_monthly_revenue:'Катталган айлык QA киреше',closing:'QA салымдын акыркы калдыгы',note:'Мезгил киреше тиешелүү ай боюнча эмес, Бишкектеги операциянын жазылган күнү боюнча аныкталат. Отчёт банк төлөмдөрүн эмес, тесттик кыймылдарды көрсөтөт.'},en:{title:'Period investment capital movements',opening:'Opening QA principal balance',contribution:'Test contribution',repaid:'QA principal repayments',bonus:'QA bonus payouts',recorded_monthly_revenue:'Recorded QA monthly revenue',closing:'Closing QA principal balance',note:'Periods follow the Bishkek recording date, not the revenue month. This statement reflects test movements, not bank payouts.'}})[state.lang];
}
function investorPeriodPanel(r){
 const x=investorPeriodRows(r),l=investorPeriodLabels(),keys=['opening','contribution','repaid','bonus','recorded_monthly_revenue','closing'];
 return '<section class="panel"><h2>'+safe(l.title)+'</h2><p>'+safe(x.start)+' — '+safe(x.end)+'</p>'+info(l.note,'info')+'<div class="grid two">'+keys.map(k=>kv(l[k],x[k]+' KGS')).join('')+'</div>'+(x.rows.length?table([t('skuVersion'),...keys.map(k=>l[k]),t('events')],x.rows.map(p=>'<tr><td>'+safe('v'+p.revision)+' · '+safe(p.principal)+' KGS</td>'+keys.map(k=>'<td>'+safe(p[k])+'</td>').join('')+'<td>'+safe(p.events)+'</td></tr>'))+'<button type="button" class="outline" data-investor-period-export="'+safe(JSON.stringify({...x,subject:state.me?.subject_id,serial:state.serial}))+'">'+safe(t('export'))+'</button>':empty(t('noData')))+'</section>';
}
function ownInvestorPlans(r){
 if(r.role!=='INVESTOR')return '';
 const l=investorPlanLabels();
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+investorPlanTable(r.investment_plans||[])+'<div class="grid two">'+kv(l.received,l.unknown)+kv(l.repaid,l.unknown)+'</div></section>'+investorPeriodPanel(r)+investmentProjectionPanel(r.investment_plans||[])+investorJournalPanel(r.investment_plans||[]);
}
function partnerProposalLabels(){
 return ({ru:{title:'Партнёрские предложения',name:'Название предложения',terms:'Индивидуальные условия',save:'Сохранить версию',draft:'Черновик',note:'Индивидуальное предложение без подписанного договора, подтверждённых начислений и выплат.',noPartner:'Нет активных партнёров. Сначала требуется предоставить роль через действующий процесс регистрации.',unknown:'Не подтверждено'},kg:{title:'Өнөктөштүк сунуштар',name:'Сунуштун аталышы',terms:'Жеке шарттар',save:'Версияны сактоо',draft:'Долбоор',note:'Кол коюлган келишимсиз жана ырасталган төлөмдөрсүз жеке сунуш.',noPartner:'Активдүү өнөктөштөр жок. Адегенде каттоо аркылуу роль берилиши керек.',unknown:'Ырасталган жок'},en:{title:'Partner proposals',name:'Proposal title',terms:'Individual terms',save:'Save revision',draft:'Draft',note:'Individual proposal, not a signed contract or verified accrual or payout.',noPartner:'No active partners. Assign the role through the existing account provisioning process first.',unknown:'Not verified'}})[state.lang];
}
function partnerDocumentState(events,proposalId){
 const last=events.filter(e=>e.proposal_id===proposalId).sort((a,b)=>b.revision-a.revision)[0];
 return !last?'draft':last.action==='END'?'ended':'recorded';
}
function partnerProposalTable(rows,admin=false,events=[]){
 const l=partnerProposalLabels(),doc=partnerContractLabels(),heads=[...(admin?[t('role')]:[]),t('hotel'),t('skuVersion'),l.name,l.terms,t('status')];
 return rows.length?table(heads,rows.map(p=>'<tr>'+(admin?'<td>'+safe(p.partner_subject_id)+'</td>':'')+'<td>'+safe(p.hotel_name_snapshot)+'</td><td>'+safe(p.revision)+'</td><td>'+safe(p.title)+'</td><td>'+safe(p.terms_text)+'</td><td>'+safe(doc[partnerDocumentState(events,p.id)])+'</td></tr>')):empty(t('noData'));
}
function partnerContractLabels(){
 return ({ru:{title:'Договорные документы',draft:'Нет оформленного документа',recorded:'Документ зарегистрирован',ended:'Действие завершено',record:'Зарегистрировать документ',end:'Завершить действие',ref:'Номер / ссылка на документ',effective:'Дата действия',history:'История документов',note:'Регистрация документа в QA не подтверждает юридическую подпись и не создаёт начислений или выплат.'},kg:{title:'Келишим документтери',draft:'Таризделген документ жок',recorded:'Документ катталды',ended:'Аракет аяктады',record:'Документти каттоо',end:'Аракетти аяктоо',ref:'Документтин номери / шилтемеси',effective:'Аракет күнү',history:'Документтердин тарыхы',note:'QA каттоо юридикалык кол коюуну ырастабайт жана төлөм түзбөйт.'},en:{title:'Contract documents',draft:'No recorded document',recorded:'Document recorded',ended:'Ended',record:'Record document',end:'End document term',ref:'Document number / reference',effective:'Effective date',history:'Document history',note:'QA document evidence is not signature verification and creates no earnings or payouts.'}})[state.lang];
}
function partnerContractAvailability(r,p){
 if(!(r.partners||[]).some(x=>x.subject_id===p.partner_subject_id&&x.active===true))return 'inactive';
 const events=r.contract_events||[],status=partnerDocumentState(events,p.id);
 if(status==='ended')return 'ended';
 if(status==='recorded')return 'END';
 if((r.proposals||[]).some(x=>x.id!==p.id&&x.hotel_id===p.hotel_id&&x.partner_subject_id===p.partner_subject_id&&partnerDocumentState(events,x.id)==='recorded'))return 'existing';
 return 'RECORD_DOCUMENT';
}
function partnerOperationLabels(){
 return ({ru:{inactive:'Партнёр неактивен.',ended:'Документ завершён.',existing:'Сначала завершите действующий документ по этой гостинице.',stale:'Предложение изменилось. Обновите раздел.',invalid:'Проверьте реквизиты и дату документа.'},kg:{inactive:'Өнөктөш активдүү эмес.',ended:'Документ аяктаган.',existing:'Адегенде ушул мейманкана боюнча учурдагы документти аяктаңыз.',stale:'Сунуш өзгөрдү. Бөлүмдү жаңыртыңыз.',invalid:'Документтин реквизиттерин жана күнүн текшериңиз.'},en:{inactive:'Partner is inactive.',ended:'Document ended.',existing:'End the current document for this hotel first.',stale:'Proposal changed. Refresh the section.',invalid:'Check the document reference and date.'}})[state.lang];
}
function partnerProposalRevision(rows,subject,hotel){
 return Math.max(0,...rows.filter(p=>p.partner_subject_id===subject&&p.hotel_id===hotel).map(p=>p.revision));
}
function partnerContractPanel(r,admin=false){
 const l=partnerContractLabels(),events=r.contract_events||[],rows=r.proposals||[];
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const day=['year','month','day'].map(k=>today.find(x=>x.type===k)?.value).join('-');
 const items=rows.map(p=>{
  const h=events.filter(e=>e.proposal_id===p.id).sort((a,b)=>a.revision-b.revision),last=h[h.length-1],ended=last?.action==='END';
  const status=!last?l.draft:ended?l.ended:l.recorded;
  const action=admin?partnerContractAvailability(r,p):null;
  const form=admin&&['RECORD_DOCUMENT','END'].includes(action)?'<form class="partner-contract-form" data-proposal="'+safe(p.id)+'" data-hotel="'+safe(p.hotel_id)+'" data-revision="'+safe(last?.revision||0)+'" data-action="'+safe(action)+'"><label>'+safe(l.ref)+'<input name="document_ref" maxlength="180" required></label><label>'+safe(l.effective)+'<input type="date" name="effective_on" value="'+safe(day)+'" max="'+safe(day)+'" '+(last?'min="'+safe(last.effective_on)+'" ':'')+'required></label><button class="outline" type="submit">'+safe(last?l.end:l.record)+'</button><div role="status"></div></form>':admin?'<p class="muted">'+safe(partnerOperationLabels()[action])+'</p>':'';
  return '<tr>'+(admin?'<td>'+safe(p.partner_subject_id)+'</td>':'')+'<td>'+safe(p.hotel_name_snapshot)+'</td><td>v'+safe(p.revision)+' · '+safe(p.title)+'</td><td>'+safe(status)+'</td><td>'+(h.length?'<details><summary>'+safe(l.history)+'</summary>'+h.map(e=>'<p>'+safe(e.action==='END'?l.ended:l.recorded)+' · '+safe(e.effective_on)+' · '+safe(e.document_ref)+'</p>').join('')+'</details>':'—')+'</td>'+(admin?'<td>'+form+'</td>':'')+'</tr>';
 });
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(items.length?table([...(admin?[t('role')]:[]),t('hotel'),t('skuVersion'),t('status'),l.history,...(admin?[t('actions')]:[])],items):empty(t('noData')))+'</section>';
}
async function savePartnerContract(form){
 const b=form.querySelector('button'),status=form.querySelector('[role=status]'),subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&!!subject&&state.me?.subject_id===subject;
 if(b.disabled||!current())return;
 const d=new FormData(form),day=String(d.get('effective_on')||''),ref=String(d.get('document_ref')||'').trim(),field=form.elements.effective_on;
 const {proposal,hotel,action}=form.dataset,revision=Number(form.dataset.revision);
 if(!proposal||!hotel||!Number.isInteger(revision)||revision<0||revision>2147483646||!ref||ref.length>180||!['RECORD_DOCUMENT','END'].includes(action)||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day>field.max||(field.min&&day<field.min)){status.textContent=partnerOperationLabels().invalid;return;}
 b.disabled=true;
 try{
  const result=await saveQaCatalogAction('partner-contract-events',{proposal_id:proposal,hotel_id:hotel,expected_revision:revision,action,document_ref:ref,effective_on:day});
  if(!current())return;
  if(result.proposal_id!==proposal||result.hotel_id!==hotel||result.revision!==revision+1||result.action!==action||result.payouts_enabled!==false||result.legal_signature_verified!==false||result.document_ref!==ref||result.effective_on!==day)throw Error(contractBalancesLabels().scope);
  await render();
 }catch(e){if(current())status.textContent=e.status===409?partnerOperationLabels().stale:e.message;}finally{if(current())b.disabled=false;}
}
function partnerFinanceLabels(){
 return ({ru:{title:'Финансовый журнал партнёра',note:'Ручные операции QA по индивидуальному документу. Не являются реальными обязательствами и выплатами.',ACCRUAL:'Тестовое начисление',REVERSAL:'Сторно начисления',TEST_PAYOUT:'Тестовая выплата',basis:'Основание по договору',source:'Исходное начисление (№)',balance:'Тестовый остаток',recover:'Сумма к возврату в тесте',save:'Записать операцию'},kg:{title:'Өнөктөштүн каржы журналы',note:'Жеке документ боюнча QA операциялары. Чыныгы милдеттенме же төлөм эмес.',ACCRUAL:'Тесттик эсептөө',REVERSAL:'Эсептөөнү жокко чыгаруу',TEST_PAYOUT:'Тесттик төлөм',basis:'Келишимдин негизи',source:'Баштапкы эсептөө (№)',balance:'Тесттик калдык',recover:'Тесттик кайтаруу суммасы',save:'Операцияны жазуу'},en:{title:'Partner financial journal',note:'Manual QA events under individual documents. Not real liabilities or payouts.',ACCRUAL:'Test accrual',REVERSAL:'Accrual reversal',TEST_PAYOUT:'Test payout',basis:'Contract basis',source:'Original accrual (#)',balance:'Test balance',recover:'Test recoverable',save:'Record event'}})[state.lang];
}
function partnerAmountCents(value,aggregate=false){
 const s=String(value),pattern=aggregate?/^(?:0|[1-9][0-9]{0,14})(?:[.][0-9]{1,2})?$/:/^(?:0|[1-9][0-9]{0,11})(?:[.][0-9]{1,2})?$/;
 if(!pattern.test(s))return null;
 const [whole,frac='']=s.split('.');
 return BigInt(whole)*100n+BigInt(frac.padEnd(2,'0'));
}
function partnerCentsText(value){
 const sign=value<0n?'-':'',n=value<0n?-value:value;
 return sign+String(n/100n)+'.'+String(n%100n).padStart(2,'0');
}
function partnerJournalAmounts(history){
 const sources=new Map();let gross=0n,reversed=0n,paid=0n;
 for(const e of history){
  const amount=partnerAmountCents(e.amount);
  if(amount===null||amount<=0n)throw Error('INVALID_PARTNER_JOURNAL');
  if(e.action==='ACCRUAL'){gross+=amount;sources.set(e.revision,amount);}
  else if(e.action==='REVERSAL'){
   const remaining=sources.get(e.source_revision);
   if(remaining===undefined||amount>remaining)throw Error('INVALID_PARTNER_JOURNAL');
   sources.set(e.source_revision,remaining-amount);reversed+=amount;
  }else if(e.action==='TEST_PAYOUT')paid+=amount;
  else throw Error('INVALID_PARTNER_JOURNAL');
 }
 return {gross,reversed,paid,balance:gross-reversed-paid,sources:[...sources].filter(([,amount])=>amount>0n)};
}
function partnerFinanceValidationLabels(){
 return ({ru:{remaining:'Доступно к сторно',invalid:'Введите положительную сумму в пределах доступного остатка и выберите исходное начисление для сторно.'},kg:{remaining:'Жокко чыгарууга жеткиликтүү',invalid:'Жеткиликтүү калдыктан ашпаган оң сумманы киргизип, баштапкы эсептөөнү тандаңыз.'},en:{remaining:'Available to reverse',invalid:'Enter a positive amount within the available balance and select the original accrual for a reversal.'}})[state.lang];
}
function partnerFinancePanel(r,admin=false){
 const l=partnerFinanceLabels(),v=partnerFinanceValidationLabels(),events=r.financial_events||[],docs=r.contract_events||[];
 const rows=(r.proposals||[]).filter(p=>docs.some(d=>d.proposal_id===p.id&&d.action==='RECORD_DOCUMENT')).map(p=>{
  const history=events.filter(e=>e.proposal_id===p.id).sort((a,b)=>a.revision-b.revision),last=history[history.length-1];
  const doc=docs.filter(d=>d.proposal_id===p.id).sort((a,b)=>a.revision-b.revision).at(-1),active=doc?.action==='RECORD_DOCUMENT'&&(!admin||(r.partners||[]).some(x=>x.subject_id===p.partner_subject_id&&x.active===true));
  const {gross,reversed,paid,balance,sources}=partnerJournalAmounts(history);
  const actions=[...(active?['ACCRUAL']:[]),...(sources.length?['REVERSAL']:[]),...(balance>0n?['TEST_PAYOUT']:[])];
  const form=admin&&actions.length&&(!last||last.revision<1000)?'<form class="partner-finance-form" data-proposal="'+safe(p.id)+'" data-hotel="'+safe(p.hotel_id)+'" data-revision="'+safe(last?.revision||0)+'" data-payout-limit="'+safe(partnerCentsText(balance>0n?balance:0n))+'"><label>'+safe(t('actions'))+'<select name="action">'+actions.map(a=>'<option value="'+a+'">'+safe(l[a])+'</option>').join('')+'</select></label><label>'+safe(t('total'))+'<input name="amount" inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,11})([.][0-9]{1,2})?" maxlength="15" required></label><label>'+safe(l.basis)+'<input name="basis" maxlength="500" required></label><label>'+safe(l.source)+'<select name="source_revision"><option value="">—</option>'+sources.map(([revision,remaining])=>'<option value="'+safe(revision)+'" data-remaining="'+safe(partnerCentsText(remaining))+'">#'+safe(revision)+' · '+safe(v.remaining)+' '+safe(partnerCentsText(remaining))+' KGS</option>').join('')+'</select></label><button class="outline" type="submit">'+safe(l.save)+'</button><div role="status"></div></form>':'';
  return '<article><h3>'+safe(p.hotel_name_snapshot)+' · '+safe(p.title)+' · v'+safe(p.revision)+(admin?' · '+safe(p.partner_subject_id):'')+'</h3><div class="grid two">'+kv(l.ACCRUAL,partnerCentsText(gross)+' KGS')+kv(l.REVERSAL,partnerCentsText(reversed)+' KGS')+kv(l.TEST_PAYOUT,partnerCentsText(paid)+' KGS')+kv(l.balance,partnerCentsText(balance>0n?balance:0n)+' KGS')+(balance<0n?kv(l.recover,partnerCentsText(-balance)+' KGS'):'')+'</div>'+(history.length?table([t('skuVersion'),t('actions'),t('total'),l.basis,l.source,t('periodStart')],history.map(e=>'<tr><td>'+safe(e.revision)+'</td><td>'+safe(l[e.action])+'</td><td>'+money(e.amount,'KGS')+'</td><td>'+safe(e.basis)+'</td><td>'+safe(e.source_revision||'—')+'</td><td>'+safe(date(e.created_at))+'</td></tr>')):empty(t('noData')))+form+'</article>';
 });
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+(rows.join('')||empty(t('noData')))+'</section>';
}
async function savePartnerFinance(form){
 const b=form.querySelector('button'),status=form.querySelector('[role=status]'),subject=state.me?.subject_id;
 const current=()=>form.isConnected&&state.view==='obligations'&&state.me?.role==='SUPER_ADMIN'&&!!subject&&state.me?.subject_id===subject;
 if(b.disabled||!current())return;
 const d=new FormData(form),action=String(d.get('action')),amount=String(d.get('amount')||'').trim(),basis=String(d.get('basis')||'').trim(),cents=partnerAmountCents(amount),source=form.elements.source_revision.selectedOptions[0];
 const {proposal,hotel}=form.dataset,revision=Number(form.dataset.revision),sourceRevision=action==='REVERSAL'?Number(d.get('source_revision')):null;
 const limit=action==='REVERSAL'?partnerAmountCents(source?.dataset.remaining):action==='TEST_PAYOUT'?partnerAmountCents(form.dataset.payoutLimit,true):null;
 if(!proposal||!hotel||!Number.isInteger(revision)||revision<0||revision>999||!basis||basis.length>500||cents===null||cents<=0n||!['ACCRUAL','REVERSAL','TEST_PAYOUT'].includes(action)||(action==='REVERSAL'&&(!Number.isInteger(sourceRevision)||sourceRevision<1||sourceRevision>revision))||(action!=='ACCRUAL'&&(limit===null||cents>limit))){status.textContent=partnerFinanceValidationLabels().invalid;return;}
 b.disabled=true;
 try{
  const result=await saveQaCatalogAction('partner-financial-events',{proposal_id:proposal,hotel_id:hotel,expected_revision:revision,action,amount,basis,source_revision:sourceRevision});
  if(!current())return;
  if(result.proposal_id!==proposal||result.hotel_id!==hotel||result.revision!==revision+1||result.action!==action||result.payouts_enabled!==false||partnerAmountCents(result.amount)!==cents||result.basis!==basis||result.source_revision!==sourceRevision)throw Error(contractBalancesLabels().scope);
  await render();
 }catch(e){if(current())status.textContent=e.status===409?partnerOperationLabels().stale:e.message;}finally{if(current())b.disabled=false;}
}
async function partnerProposalAdminPanel(){
 const l=partnerProposalLabels(),r=await api('/v1/platform/partner-proposals'),partners=r.partners.filter(p=>p.active);
 const form=partners.length&&r.hotels.length?'<form id="partner-proposal-form" class="admin-form" data-revisions="'+safe(JSON.stringify(r.proposals.map(({partner_subject_id,hotel_id,revision})=>({partner_subject_id,hotel_id,revision}))))+'"><label>'+safe(t('role'))+'<select name="partner_subject_id">'+partners.map(p=>'<option value="'+safe(p.subject_id)+'">'+safe(p.subject_id)+'</option>').join('')+'</select></label><label>'+safe(t('hotel'))+'<select name="hotel_id">'+r.hotels.map(h=>'<option value="'+safe(h.id)+'">'+safe(h.display_name)+'</option>').join('')+'</select></label><label>'+safe(l.name)+'<input name="title" minlength="2" maxlength="120" required></label><label>'+safe(l.terms)+'<textarea name="terms_text" minlength="2" maxlength="2000" required></textarea></label><button class="primary" type="submit">'+safe(l.save)+'</button><div role="status"></div></form>':info(partners.length?t('noHotels'):l.noPartner,'info');
 return '<section class="panel"><h2>'+safe(l.title)+'</h2>'+info(l.note,'info')+participantRosterSummary(r.partners,'partners')+form+partnerProposalTable(r.proposals,true,r.contract_events||[])+'</section>'+partnerContractPanel(r,true)+partnerFinancePanel(r,true);
}
function partnerPeriodStatement(r,period){
 if(r.role!=='PARTNER'||r.currency!=='KGS'||r.data_provenance!=='QA_ONLY_NOT_BANK_RECONCILED'||r.actual_paid_kg!==null||r.outstanding_payable_kg!==null||r.payouts_enabled!==false||r.legal_signature_verified!==false||!['day','week','month'].includes(period)||!/^\d{4}-\d{2}-\d{2}$/.test(r.as_of||''))throw Error('INVALID_PARTNER_STATEMENT');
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
 if(e.target.classList.contains('owner-hotel-grants-form')){e.preventDefault();saveOwnerHotelGrants(e.target);return;}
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
