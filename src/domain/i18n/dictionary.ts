import type {
  LocaleCode,
  RoomStyleId,
  UnitStatus,
  UnitTypology,
} from '../schema/manifest.schema';
import type { SpatialStep } from '../state/spatialFsm';

export const trDictionary = {
  // Global & Accessibility
  skipToStage: 'Ana sahneye geç',
  appLandmarkLabel: 'Vespera Bosphorus İnteraktif Mimari Vitrin',
  backButton: 'Geri',
  backToTower: 'Kuleye Dön',
  backToFloorPlan: 'Kat Planına Dön',
  backToApartment: 'Daire Planına Dön',
  resetToTower: 'Kuleye Dön',
  closeLabel: 'Kapat',
  stepLabel: 'Kademe',
  loadingManifest: 'Mimari proje verisi yükleniyor...',
  manifestErrorTitle: 'Proje verisi yüklenemedi',
  retryButton: 'Tekrar Dene',

  // Tower Floor Selector Card (V3-M2)
  towerFloorSelectHeading: 'Kat Seçimi',
  towerFloorLevelPrefix: 'Kat',
  towerFloorExploreCta: 'Katı İncele',
  towerFloorStartingFrom: 'Başlangıç',
  towerFloorAvailableSummary: 'müsait',
  towerFloorSliderAria: 'Kule kat seçici sürgüsü',
  utilitySettingsLabel: 'Dil, para birimi ve ölçü tercihleri',
  inventoryShortLabel: 'Envanter',
  roomUnitTelemetryLabel: 'Daire Bilgisi',
  roomUnitTelemetryHideLabel: 'Bilgiyi Gizle',
  stylePendingTag: 'Hazırlanıyor',

  // V3-M5 Landing Editorial Navbar, Plaque & Project Dossier
  navLocationBadge: "Bebek · 41°04'N",
  navMainAriaLabel: 'Ana mimari gezinti',
  navLinkTower: 'Kule',
  navLinkFloors: 'Kat Planları',
  navLinkArchitecture: 'Mimarî',
  navLinkLocation: 'Konum',
  navViewingCta: 'Randevu',
  plaqueKicker: 'Bebek Sahili · Özel Koleksiyon',
  plaqueTitle: 'Boğaz’a Açılan Yedi Katlı Mimari Sükûnet',
  plaqueSubtitle:
    'Roma Gümüş Traverteni, bronz doğrama ve 270° kesintisiz Boğaz panoraması.',
  plaqueResidencesWord: 'Rezidans',
  plaqueDeliveryMetric: '2027 Q4 Teslim',
  plaqueExploreInventory: 'Envanteri İncele',
  plaqueOpenDossier: 'Mimari Dosya',
  plaqueHint: 'Bina cephesinden bir kat seçin veya sağdaki sürgüyü kullanın',
  dossierTitle: 'Mimari Proje Dosyası',
  dossierSubtitle: 'Vespera Bosphorus · Bebek, İstanbul',
  dossierCloseLabel: 'Proje dosyasını kapat',
  dossierTabArchitecture: 'Mimarî & Malzeme',
  dossierTabLocation: 'Bebek & Konum',
  dossierTabViewing: 'Özel Randevu',
  archFacadeTitle: 'Cephe Kabuğu',
  archFacadeBody:
    'Doğal dokulu UHPC Roma Gümüş Traverteni paneller, güneş kırıcı yatay kat silmeleri ve akustik izolasyonlu çift cidarlı mimari kurgu.',
  archGlazingTitle: 'Cam & Doğrama',
  archGlazingBody:
    'Ultra berrak Low-Iron Starphire tabandan tavana cam sistemleri ve Schüco C34 anodize koyu bronz ince profil doğrama.',
  archInteriorTitle: 'İç Mekan Paleti',
  archInteriorBody:
    'Mat honlu Fior di Bosco doğal mermer, fırçalanmış Avrupa beyaz meşe parke ve gizli mimari lineer aydınlatma.',
  archScaleTitle: 'Yapı Ölçeği & Teslim',
  archScaleBody:
    '{floors} konut katı, toplam {units} seçkin rezidans, kat başına en fazla 4 bağımsız bölüm ve 2027 4. çeyrek anahtar teslimi.',
  locLead:
    'Bebek sahil bandının en sakin yamacında, güney-doğu yönelimli kesintisiz Boğaz ve tarihi yarımada perspektifi.',
  locDist1Label: 'Bebek Parkı',
  locDist1Value: '2 dk',
  locDist2Label: 'Boğaziçi Üniversitesi',
  locDist2Value: '4 dk',
  locDist3Label: 'İstinye Park & Marina',
  locDist3Value: '11 dk',
  locDist4Label: 'İstanbul Havalimanı',
  locDist4Value: '35 dk',
  locOrientationTitle: 'Yönelim & Manzara Notu',
  locOrientationBody:
    'Tüm konut salonları gün boyu dengeli doğal ışık alacak şekilde güney-doğu Boğaz aksına açılır; üst katlarda 270° panoramik teraslar yer alır.',
  viewingLead:
    'Bebek satış galerisinde maket sunumu ve kişiye özel daire incelemesi için randevu talebi oluşturun.',
  viewingNameLabel: 'Ad Soyad',
  viewingNamePlaceholder: 'Örn. Selin Demir',
  viewingContactLabel: 'Telefon veya E-posta',
  viewingContactPlaceholder: '+90 5XX XXX XX XX veya e-posta',
  viewingTypologyLabel: 'Tercih Edilen Tipoloji',
  viewingSubmitCta: 'Özel Gösterim Talep Et',
  viewingConfirmTitle: 'Talebiniz Önizleme Oturumuna Kaydedildi',
  viewingConfirmBody:
    'Bu interaktif vitrin önizleme modunda çalışmaktadır; form verileri harici bir sunucuya iletilmemiştir. Satış ofisi entegrasyonu canlı yayında devreye alınır.',
  viewingNewRequestCta: 'Yeni Talep Oluştur',

  // 4-Step Spine Titles & Prompts
  stepTowerTitle: 'Kule Dış Cephesi',
  stepTowerSubtitle: 'Keşfetmek istediğiniz katı kule üzerinden seçin',
  stepFloorPlateTitle: 'Kat Planı Kesiti',
  stepFloorPlateSubtitle: 'İncelemek istediğiniz daireyi seçin',
  stepApartment3dTitle: '3D Daire Kesiti',
  stepApartment3dSubtitle: 'İç mekanını görmek istediğiniz odayı seçin',
  stepRoomViewTitle: 'İç Mekan Konsepti',
  stepRoomViewSubtitle: 'Dekorasyon stilini veya boş mimari kabuğu karşılaştırın',

  // Styles & Furnished Toggle (Zero AI-Vibe)
  interiorConceptLabel: 'İç Mekan Konsepti',
  styleModernLuxury: 'Modern Lüks',
  styleMinimalist: 'Minimalist',
  styleJapandi: 'Japandi',
  furnishedLabel: 'Eşyalı',
  emptyShellLabel: 'Boş',
  conceptPendingNote: 'Bu dekorasyon stili üretim sırasında — şu an Boş Mimari Kabuk görüntülenmektedir',
  roomSwitcherLabel: 'Odalar',
  breadcrumbNavLabel: 'Gezinti yolu',
  quickSelectLabel: 'Hızlı seçim',
  areaMinLabel: 'Min. Brüt',
  areaMaxLabel: 'Maks. Brüt',
  unitsCountLabel: 'Daire',
  availableCountLabel: 'Satılık',
  floorsSummaryLabel: 'Kat',
  fxDateLabel: 'Kur referansı',
  towerWordmarkShort: 'Kule',
  zoomInLabel: 'Yakınlaştır',
  zoomOutLabel: 'Uzaklaştır',
  zoomResetLabel: 'Sıfırla',
  zoomGroupLabel: 'Plan yakınlaştırma kontrolleri',
  roomFitFill: 'Tam Kadraj',
  roomFitContain: 'Sığdır',
  cardCollapseLabel: 'Bilgi kartını daralt',
  cardExpandLabel: 'Bilgi kartını genişlet',

  // Inventory Drawer (Daire Rehberi)
  inventoryTitle: 'Daire Rehberi',
  inventoryOpenLabel: 'Daire Rehberi',
  inventoryCloseLabel: 'Daire Rehberini Kapat',
  inventoryCountSuffix: 'daire',
  filterTypologyLabel: 'Daire Tipi',
  filterStatusLabel: 'Durum',
  filterFloorLabel: 'Kat',
  sortByLabel: 'Sıralama',
  typologyAll: 'Tümü',
  typology1Plus1: '1+1',
  typology2Plus1: '2+1',
  typology3Plus1: '3+1',
  typologyPenthouse: 'Penthouse',
  statusAll: 'Tümü',
  floorAll: 'Tüm Katlar',
  sortFloorAsc: 'Kat (Artan)',
  sortPriceAsc: 'Fiyat (Artan)',
  sortPriceDesc: 'Fiyat (Azalan)',
  sortAreaDesc: 'Alan (Büyükten Küçüğe)',
  noMatchingUnits: 'Seçili filtrelere uygun daire bulunamadı.',
  resetFilters: 'Filtreleri Sıfırla',

  // Unit Specs
  floorLabel: 'Kat',
  unitLabel: 'Daire',
  grossAreaLabel: 'Brüt',
  netAreaLabel: 'Net',
  terraceAreaLabel: 'Teras',
  aspectLabel: 'Cephe',
  priceLabel: 'Liste Fiyatı',
  inspectUnit: '3D Planı İncele',
  walkInside: 'İçeri Gir',

  // Unit Statuses
  statusAvailable: 'Satılık',
  statusReserved: 'Rezerve',
  statusSold: 'Satıldı',

  // Preferences & FX
  languageLabel: 'Dil',
  currencyLabel: 'Para Birimi',
  areaUnitLabel: 'Ölçü Birimi',
  areaSqm: 'm²',
  areaSqft: 'sq ft',
  fxDisclaimer: 'Döviz karşılıkları bilgilendirme amaçlıdır; satış işlemleri TL bazlıdır.',

  // ARIA Templates
  ariaStageRegion: 'İnteraktif mimari sahne',
  ariaSelectFloor: '{floor} katını incele',
  ariaSelectUnit: '{code} numaralı {typology} daireyi seç ({status})',
  ariaSelectRoom: '{room} odasını görüntüle',
  ariaStyleGroup: 'İç mekan dekorasyon stili seçimi',
  ariaFurnishedToggle: 'Boş mimari kabuk ve eşyalı görünüm geçişi',
} as const;

export type TranslationKey = keyof typeof trDictionary;

export const enDictionary: Record<TranslationKey, string> = {
  // Global & Accessibility
  skipToStage: 'Skip to main stage',
  appLandmarkLabel: 'Vespera Bosphorus Interactive Architectural Showcase',
  backButton: 'Back',
  backToTower: 'Back to Tower',
  backToFloorPlan: 'Back to Floor Plan',
  backToApartment: 'Back to Residence',
  resetToTower: 'Tower View',
  closeLabel: 'Close',
  stepLabel: 'Stage',
  loadingManifest: 'Loading architectural project manifest...',
  manifestErrorTitle: 'Unable to load project data',
  retryButton: 'Retry',

  // Tower Floor Selector Card (V3-M2)
  towerFloorSelectHeading: 'Choose Your Floor',
  towerFloorLevelPrefix: 'Level',
  towerFloorExploreCta: 'Explore Floor',
  towerFloorStartingFrom: 'Starting from',
  towerFloorAvailableSummary: 'available',
  towerFloorSliderAria: 'Tower floor selector slider',
  utilitySettingsLabel: 'Language, currency, and area preferences',
  inventoryShortLabel: 'Inventory',
  roomUnitTelemetryLabel: 'Residence Specs',
  roomUnitTelemetryHideLabel: 'Hide Specs',
  stylePendingTag: 'Preview Soon',

  // V3-M5 Landing Editorial Navbar, Plaque & Project Dossier
  navLocationBadge: "Bebek · 41°04'N",
  navMainAriaLabel: 'Primary architectural navigation',
  navLinkTower: 'Tower',
  navLinkFloors: 'Floor Plans',
  navLinkArchitecture: 'Architecture',
  navLinkLocation: 'Location',
  navViewingCta: 'Viewing',
  plaqueKicker: 'Bebek Waterfront · Private Collection',
  plaqueTitle: 'Seven Stories of Bosphorus Architectural Calm',
  plaqueSubtitle:
    'Roman Silver Travertine, dark bronze glazing, and uninterrupted 270° Bosphorus panoramas.',
  plaqueResidencesWord: 'Residences',
  plaqueDeliveryMetric: 'Q4 2027 Handover',
  plaqueExploreInventory: 'Explore Inventory',
  plaqueOpenDossier: 'Project Dossier',
  plaqueHint: 'Select a floor on the facade or use the elevation slider',
  dossierTitle: 'Architectural Dossier',
  dossierSubtitle: 'Vespera Bosphorus · Bebek, Istanbul',
  dossierCloseLabel: 'Close project dossier',
  dossierTabArchitecture: 'Architecture',
  dossierTabLocation: 'Location',
  dossierTabViewing: 'Private Viewing',
  archFacadeTitle: 'Facade Envelope',
  archFacadeBody:
    'Natural-honed UHPC Roman Silver Travertine panels, cantilevered horizontal floor bands, and acoustically damped double-skin detailing.',
  archGlazingTitle: 'Glazing & Framing',
  archGlazingBody:
    'Ultra-clear Low-Iron Starphire floor-to-ceiling glazing paired with Schüco C34 dark anodized bronze slimline profiles.',
  archInteriorTitle: 'Interior Materiality',
  archInteriorBody:
    'Honed Fior di Bosco natural marble, brushed European white oak flooring, and concealed architectural linear illumination.',
  archScaleTitle: 'Building Scale & Delivery',
  archScaleBody:
    '{floors} residential floors, {units} curated residences, maximum 4 homes per level, scheduled for Q4 2027 handover.',
  locLead:
    'Positioned along Bebek’s quietest waterfront ridge with south-east orientation and unobstructed Bosphorus perspectives.',
  locDist1Label: 'Bebek Park',
  locDist1Value: '2 min',
  locDist2Label: 'Boğaziçi University',
  locDist2Value: '4 min',
  locDist3Label: 'İstinye Park & Marina',
  locDist3Value: '11 min',
  locDist4Label: 'Istanbul Airport',
  locDist4Value: '35 min',
  locOrientationTitle: 'Orientation & Panorama Note',
  locOrientationBody:
    'Principal living salons open directly onto the south-east Bosphorus axis for balanced natural light, topped by 270° panoramic terraces.',
  viewingLead:
    'Schedule a private architectural presentation and residence walkthrough at the Bebek gallery.',
  viewingNameLabel: 'Full Name',
  viewingNamePlaceholder: 'e.g. Selin Demir',
  viewingContactLabel: 'Phone or Email',
  viewingContactPlaceholder: '+90 5XX XXX XX XX or email',
  viewingTypologyLabel: 'Preferred Typology',
  viewingSubmitCta: 'Request Private Viewing',
  viewingConfirmTitle: 'Request Recorded in Preview Session',
  viewingConfirmBody:
    'This interactive showcase is running in preview mode; no form data was transmitted to an external server. Sales gallery dispatch is activated in production.',
  viewingNewRequestCta: 'Submit Another Request',

  // 4-Step Spine Titles & Prompts
  stepTowerTitle: 'Tower Facade',
  stepTowerSubtitle: 'Select a residential floor on the tower',
  stepFloorPlateTitle: 'Floor Plate Section',
  stepFloorPlateSubtitle: 'Choose a residence on this floor',
  stepApartment3dTitle: '3D Residence Cutaway',
  stepApartment3dSubtitle: 'Select a room to step inside',
  stepRoomViewTitle: 'Interior Concept',
  stepRoomViewSubtitle: 'Compare interior design styles or the bare architectural shell',

  // Styles & Furnished Toggle (Zero AI-Vibe)
  interiorConceptLabel: 'Interior Concept',
  styleModernLuxury: 'Modern Luxury',
  styleMinimalist: 'Minimalist',
  styleJapandi: 'Japandi',
  furnishedLabel: 'Furnished',
  emptyShellLabel: 'Empty Shell',
  conceptPendingNote: 'Concept render queued — showing bare architectural shell',
  roomSwitcherLabel: 'Rooms',
  breadcrumbNavLabel: 'Breadcrumb navigation',
  quickSelectLabel: 'Quick selection',
  areaMinLabel: 'Min. Gross',
  areaMaxLabel: 'Max. Gross',
  unitsCountLabel: 'Residences',
  availableCountLabel: 'Available',
  floorsSummaryLabel: 'Floors',
  fxDateLabel: 'FX snapshot',
  towerWordmarkShort: 'Tower',
  zoomInLabel: 'Zoom in',
  zoomOutLabel: 'Zoom out',
  zoomResetLabel: 'Reset',
  zoomGroupLabel: 'Plan zoom controls',
  roomFitFill: 'Fill Frame',
  roomFitContain: 'Fit All',
  cardCollapseLabel: 'Collapse info card',
  cardExpandLabel: 'Expand info card',

  // Inventory Drawer
  inventoryTitle: 'Residence Guide',
  inventoryOpenLabel: 'Residence Guide',
  inventoryCloseLabel: 'Close Residence Guide',
  inventoryCountSuffix: 'residences',
  filterTypologyLabel: 'Layout',
  filterStatusLabel: 'Availability',
  filterFloorLabel: 'Floor',
  sortByLabel: 'Sort',
  typologyAll: 'All',
  typology1Plus1: '1+1',
  typology2Plus1: '2+1',
  typology3Plus1: '3+1',
  typologyPenthouse: 'Penthouse',
  statusAll: 'All',
  floorAll: 'All Floors',
  sortFloorAsc: 'Floor (Ascending)',
  sortPriceAsc: 'Price (Low to High)',
  sortPriceDesc: 'Price (High to Low)',
  sortAreaDesc: 'Area (Largest First)',
  noMatchingUnits: 'No residences match the selected criteria.',
  resetFilters: 'Reset Filters',

  // Unit Specs
  floorLabel: 'Floor',
  unitLabel: 'Residence',
  grossAreaLabel: 'Gross',
  netAreaLabel: 'Net',
  terraceAreaLabel: 'Terrace',
  aspectLabel: 'Aspect',
  priceLabel: 'Asking Price',
  inspectUnit: 'Inspect 3D Plan',
  walkInside: 'Step Inside',

  // Unit Statuses
  statusAvailable: 'Available',
  statusReserved: 'Reserved',
  statusSold: 'Sold',

  // Preferences & FX
  languageLabel: 'Language',
  currencyLabel: 'Currency',
  areaUnitLabel: 'Area Unit',
  areaSqm: 'm²',
  areaSqft: 'sq ft',
  fxDisclaimer: 'Foreign currency equivalents are indicative; sales are contracted in TRY.',

  // ARIA Templates
  ariaStageRegion: 'Interactive architectural stage',
  ariaSelectFloor: 'Inspect floor {floor}',
  ariaSelectUnit: 'Select {typology} residence {code} ({status})',
  ariaSelectRoom: 'View {room}',
  ariaStyleGroup: 'Interior design style selector',
  ariaFurnishedToggle: 'Toggle between empty architectural shell and furnished interior',
};

export const DICTIONARIES: Record<LocaleCode, Record<TranslationKey, string>> = {
  tr: trDictionary,
  en: enDictionary,
};

export function t(locale: LocaleCode, key: TranslationKey): string {
  return DICTIONARIES[locale][key];
}

export function getStepTitle(step: SpatialStep, locale: LocaleCode): string {
  switch (step) {
    case 'TOWER':
      return t(locale, 'stepTowerTitle');
    case 'FLOOR_PLATE':
      return t(locale, 'stepFloorPlateTitle');
    case 'APARTMENT_3D':
      return t(locale, 'stepApartment3dTitle');
    case 'ROOM_VIEW':
      return t(locale, 'stepRoomViewTitle');
  }
}

export function getStepSubtitle(step: SpatialStep, locale: LocaleCode): string {
  switch (step) {
    case 'TOWER':
      return t(locale, 'stepTowerSubtitle');
    case 'FLOOR_PLATE':
      return t(locale, 'stepFloorPlateSubtitle');
    case 'APARTMENT_3D':
      return t(locale, 'stepApartment3dSubtitle');
    case 'ROOM_VIEW':
      return t(locale, 'stepRoomViewSubtitle');
  }
}

export function getStyleLabel(style: RoomStyleId, locale: LocaleCode): string {
  switch (style) {
    case 'modern-luxury':
      return t(locale, 'styleModernLuxury');
    case 'minimalist':
      return t(locale, 'styleMinimalist');
    case 'japandi':
      return t(locale, 'styleJapandi');
  }
}

export function getStatusLabel(status: UnitStatus, locale: LocaleCode): string {
  switch (status) {
    case 'available':
      return t(locale, 'statusAvailable');
    case 'reserved':
      return t(locale, 'statusReserved');
    case 'sold':
      return t(locale, 'statusSold');
  }
}

export function getTypologyLabel(typology: UnitTypology, locale: LocaleCode): string {
  switch (typology) {
    case '1+1':
      return t(locale, 'typology1Plus1');
    case '2+1':
      return t(locale, 'typology2Plus1');
    case '3+1':
      return t(locale, 'typology3Plus1');
    case 'penthouse':
      return t(locale, 'typologyPenthouse');
  }
}
