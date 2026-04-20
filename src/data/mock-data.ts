import { 
  Hospital, 
  User, 
  ConsultationCase, 
  Message, 
  KnowledgeItem, 
  AuditReport,
  AnalyticsSnapshot,
  ConsultantSpecialty 
} from '@/types';

// ============================================
// MOCK HOSPITALS
// ============================================
export const hospitals: Hospital[] = [
  {
    id: 'h1',
    nameAr: 'مستشفى الملك فهد العام',
    nameEn: 'King Fahd General Hospital',
    code: 'KFGH',
    region: 'جدة',
    type: 'tertiary',
    accreditationStatus: 'accredited',
  },
  {
    id: 'h2',
    nameAr: 'مجمع الملك عبدالله الطبي ومستشفى الولادة والأطفال التخصصي',
    nameEn: 'King Abdullah Medical Complex & Maternity Hospital',
    code: 'KAMC',
    region: 'جدة',
    type: 'tertiary',
    accreditationStatus: 'accredited',
  },
  {
    id: 'h3',
    nameAr: 'مستشفى العزيزية للأطفال',
    nameEn: 'Al-Aziziyah Children Hospital',
    code: 'ACH',
    region: 'جدة',
    type: 'secondary',
    accreditationStatus: 'accredited',
  },
  {
    id: 'h4',
    nameAr: 'مستشفى العيون',
    nameEn: 'Eye Hospital',
    code: 'EH',
    region: 'جدة',
    type: 'secondary',
    accreditationStatus: 'accredited',
  },
  {
    id: 'h5',
    nameAr: 'مستشفى رابغ العام',
    nameEn: 'Rabigh General Hospital',
    code: 'RGH',
    region: 'رابغ',
    type: 'secondary',
    accreditationStatus: 'pending',
  },
  {
    id: 'h6',
    nameAr: 'مجمع إرادة والصحة النفسية – خدمات إرادة',
    nameEn: 'Eradah Mental Health Complex',
    code: 'EMHC',
    region: 'جدة',
    type: 'tertiary',
    accreditationStatus: 'accredited',
  },
];

// ============================================
// PRIMARY HEALTHCARE CENTERS
// ============================================
export const phcCenters: Hospital[] = [
  { id: 'phc1', nameAr: 'مركز الرعاية الصحية الأولية - بريمان', nameEn: 'PHC - Briman', code: 'PHC-BRM', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc2', nameAr: 'مركز الرعاية الصحية الأولية - الابواء', nameEn: 'PHC - Al-Abwa', code: 'PHC-ABW', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc3', nameAr: 'مركز الرعاية الصحية الأولية - البوادي 2', nameEn: 'PHC - Al-Bawadi 2', code: 'PHC-BWD2', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc4', nameAr: 'مركز الرعاية الصحية الأولية - السلامة', nameEn: 'PHC - Al-Salamah', code: 'PHC-SLM', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc5', nameAr: 'مركز الرعاية الصحية الأولية - الشاطئ', nameEn: 'PHC - Al-Shati', code: 'PHC-SHT', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc6', nameAr: 'مركز الرعاية الصحية الأولية - الصفا (2)', nameEn: 'PHC - Al-Safa 2', code: 'PHC-SF2', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc7', nameAr: 'مركز الرعاية الصحية الأولية - الصفا (1)', nameEn: 'PHC - Al-Safa 1', code: 'PHC-SF1', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc8', nameAr: 'مركز الرعاية الصحية الأولية - الصليب الشرقي', nameEn: 'PHC - Al-Saleeb Al-Sharqi', code: 'PHC-SLS', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc9', nameAr: 'مركز الرعاية الصحية الأولية - الفيصلية', nameEn: 'PHC - Al-Faisaliyah', code: 'PHC-FSL', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc10', nameAr: 'مركز الرعاية الصحية الأولية - المروة', nameEn: 'PHC - Al-Marwa', code: 'PHC-MRW', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc11', nameAr: 'مركز الرعاية الصحية الأولية - النعيم', nameEn: 'PHC - Al-Naeem', code: 'PHC-NEM', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc12', nameAr: 'مركز الرعاية الصحية الأولية - النويبع', nameEn: 'PHC - Al-Nuwaiba', code: 'PHC-NWB', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc13', nameAr: 'مركز الرعاية الصحية الأولية - أبحر الشمالية', nameEn: 'PHC - Abhur Al-Shamaliyah', code: 'PHC-ABS', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc14', nameAr: 'مركز الرعاية الصحية الأولية - ثول', nameEn: 'PHC - Thuwal', code: 'PHC-THW', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc15', nameAr: 'مركز الرعاية الصحية الأولية - حجر', nameEn: 'PHC - Hajar', code: 'PHC-HJR', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc16', nameAr: 'مركز الرعاية الصحية الأولية - ذهبان', nameEn: 'PHC - Dhahban', code: 'PHC-DHB', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc17', nameAr: 'مركز الرعاية الصحية الأولية - رابغ', nameEn: 'PHC - Rabigh', code: 'PHC-RBG', region: 'رابغ', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc18', nameAr: 'مركز الرعاية الصحية الأولية - صعبر', nameEn: 'PHC - Saabir', code: 'PHC-SBR', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc19', nameAr: 'مركز الرعاية الصحية الأولية - كلية', nameEn: 'PHC - Kuliyah', code: 'PHC-KLY', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc20', nameAr: 'مركز الرعاية الصحية الأولية - مستورة', nameEn: 'PHC - Masturah', code: 'PHC-MST', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc21', nameAr: 'مركز الرعاية الصحية الأولية - مشرفة', nameEn: 'PHC - Mushrifah', code: 'PHC-MSH', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc22', nameAr: 'مركز الرعاية الصحية الأولية - مغينية', nameEn: 'PHC - Mughayniyah', code: 'PHC-MGH', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc23', nameAr: 'مركز الرعاية الصحية الأولية - الماجد', nameEn: 'PHC - Al-Majid', code: 'PHC-MJD', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc24', nameAr: 'مركز الرعاية الصحية الأولية - الرحاب', nameEn: 'PHC - Al-Rehab', code: 'PHC-RHB', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc25', nameAr: 'مركز الرعاية الصحية الأولية - المرجانية', nameEn: 'PHC - Al-Murjaniyah', code: 'PHC-MRJ', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc26', nameAr: 'مركز الرعاية الصحية الأولية - المرخة', nameEn: 'PHC - Al-Markha', code: 'PHC-MRK', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc27', nameAr: 'مركز الرعاية الصحية الأولية - خالد النموذجي', nameEn: 'PHC - Khalid Model', code: 'PHC-KHM', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc28', nameAr: 'مركز الرعاية الصحية الأولية - البوادي1', nameEn: 'PHC - Al-Bawadi 1', code: 'PHC-BWD1', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc29', nameAr: 'مركز الرعاية الصحية الأولية - الجوبة', nameEn: 'PHC - Al-Jawbah', code: 'PHC-JWB', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc30', nameAr: 'مركز الرعاية الصحية الأولية - الريان', nameEn: 'PHC - Al-Rayyan', code: 'PHC-RYN', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc31', nameAr: 'مركز الرعاية الصحية الأولية - 505 (الشراع)', nameEn: 'PHC - 505 (Al-Shira)', code: 'PHC-505', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc32', nameAr: 'مركز الرعاية الصحية الأولية - الوفاء', nameEn: 'PHC - Al-Wafa', code: 'PHC-WFA', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc33', nameAr: 'مركز الرعاية الصحية الأولية - النهضة', nameEn: 'PHC - Al-Nahdah', code: 'PHC-NHD', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc34', nameAr: 'مركز الرعاية الصحية الأولية - الجحفة', nameEn: 'PHC - Al-Juhfah', code: 'PHC-JHF', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc35', nameAr: 'مركز الرعاية الصحية الأولية - الصالحية', nameEn: 'PHC - Al-Salhiyah', code: 'PHC-SLH', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc36', nameAr: 'مركز الرعاية الصحية الأولية - الصواري', nameEn: 'PHC - Al-Sawari', code: 'PHC-SWR', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
  { id: 'phc37', nameAr: 'مركز الرعاية الصحية الأولية - الفردوس', nameEn: 'PHC - Al-Firdaws', code: 'PHC-FRD', region: 'جدة', type: 'primary', accreditationStatus: 'accredited' },
];

// ============================================
// MOCK USERS
// ============================================
export const specialtyLabels: Record<string, string> = {
  general: 'مستشار جودة عام',
  accreditation: 'مستشار إدارة الاعتماد',
  committees: 'مستشار إدارة اللجان',
  risk_management: 'مستشار إدارة المخاطر',
  charters: 'مستشار إدارة المواثيق',
  patient_safety: 'مستشار سلامة المرضى',
};

export const users: User[] = [
  {
    id: 'u1',
    nameAr: 'د. سارة الأحمد',
    nameEn: 'Dr. Sarah Al-Ahmad',
    email: 'sarah.ahmad@kfsh.med.sa',
    role: 'hospital_user',
    hospitalId: 'h1',
    department: 'إدارة الجودة',
    position: 'مسؤول الجودة',
  },
  {
    id: 'u2',
    nameAr: 'أ. محمد العتيبي',
    nameEn: 'Mohammed Al-Otaibi',
    email: 'mohammed.otaibi@cluster.health.sa',
    role: 'consultant',
    specialty: 'accreditation',
    department: 'إدارة جودة التجمع',
    position: 'مستشار اعتماد',
  },
  {
    id: 'u3',
    nameAr: 'د. فاطمة الزهراني',
    nameEn: 'Dr. Fatima Al-Zahrani',
    email: 'fatima.zahrani@cluster.health.sa',
    role: 'admin',
    department: 'الإدارة العامة للجودة',
    position: 'مدير النظام',
  },
  {
    id: 'u4',
    nameAr: 'أ. خالد منصور',
    nameEn: 'Khaled Mansour',
    email: 'khaled.mansour@cluster.health.sa',
    role: 'consultant',
    specialty: 'general',
    department: 'إدارة جودة التجمع',
    position: 'مستشار جودة عام',
  },
];

// ============================================
// MOCK CONSULTATION CASES
// ============================================
export const consultationCases: ConsultationCase[] = [
  {
    id: 'c1',
    caseNumber: 'QC-2026-0001',
    userId: 'u1',
    hospitalId: 'h1',
    pathway: 'accreditation',
    status: 'in_review',
    subject: 'استفسار حول معيار ESR.1 - تقييم المخاطر',
    description: 'نحتاج توضيح حول متطلبات تقييم المخاطر المؤسسية وفق معايير CBAHI الجديدة',
    createdAt: '2026-01-15T10:30:00Z',
    updatedAt: '2026-01-16T14:20:00Z',
    assignedReviewerId: 'u2',
    riskLevel: 'medium',
    aiSummary: 'استفسار يتعلق بمتطلبات معيار ESR.1 الخاص بتقييم المخاطر المؤسسية',
    aiRiskInsight: 'يُنصح بمراجعة دليل CBAHI الإصدار الرابع للاطلاع على التحديثات',
    aiResponse: 'بناءً على معايير CBAHI الإصدار الرابع، يجب أن يشمل تقييم المخاطر المؤسسية (ESR.1) جميع أقسام المنشأة الصحية بما في ذلك:\n\n1. **الأقسام السريرية**: تقييم المخاطر المتعلقة بسلامة المرضى والإجراءات الطبية\n2. **الأقسام الإدارية**: تقييم المخاطر التشغيلية والمالية\n3. **الخدمات المساندة**: تقييم مخاطر سلسلة الإمداد والصيانة\n4. **البنية التحتية**: تقييم مخاطر المباني والمعدات\n\n**التوصيات:**\n- إجراء تقييم شامل سنوياً\n- مراجعات ربع سنوية للمخاطر العالية\n- توثيق جميع التقييمات في سجل المخاطر المؤسسي\n- ربط نتائج التقييم بخطة التحسين المؤسسية',
    relatedStandards: ['ESR.1', 'ESR.2', 'LD.3'],
    tags: ['اعتماد', 'مخاطر', 'CBAHI'],
  },
  {
    id: 'c2',
    caseNumber: 'QC-2026-0002',
    userId: 'u1',
    hospitalId: 'h1',
    pathway: 'patient_safety',
    status: 'ai_processed',
    subject: 'استفسار عن إجراءات التحقيق في حوادث السقوط',
    description: 'ما هي الخطوات المطلوبة لإجراء تحليل السبب الجذري (RCA) لحوادث سقوط المرضى؟',
    createdAt: '2026-01-14T08:15:00Z',
    updatedAt: '2026-01-15T09:00:00Z',
    riskLevel: 'high',
    aiSummary: 'استفسار عن منهجية تحليل السبب الجذري لحوادث السقوط',
    aiRiskInsight: 'يُنصح بمراجعة معايير PS.1 و PS.3 لإجراءات التحقيق',
    relatedStandards: ['PS.1', 'PS.3', 'PS.5'],
    tags: ['سلامة المرضى', 'سقوط', 'RCA'],
  },
  {
    id: 'c3',
    caseNumber: 'QC-2026-0003',
    userId: 'u1',
    hospitalId: 'h2',
    pathway: 'charters',
    status: 'submitted',
    subject: 'مراجعة سياسة مكافحة العدوى',
    description: 'نرجو مراجعة سياسة مكافحة العدوى المحدثة وإبداء الملاحظات',
    createdAt: '2026-01-16T11:00:00Z',
    updatedAt: '2026-01-16T11:00:00Z',
    riskLevel: 'low',
    tags: ['وثائق', 'مكافحة العدوى'],
  },
  {
    id: 'c4',
    caseNumber: 'QC-2026-0004',
    userId: 'u1',
    hospitalId: 'h3',
    pathway: 'committees',
    status: 'approved',
    subject: 'تشكيل لجنة السلامة الدوائية',
    description: 'استفسار حول متطلبات تشكيل لجنة السلامة الدوائية',
    createdAt: '2026-01-10T09:30:00Z',
    updatedAt: '2026-01-12T16:45:00Z',
    assignedReviewerId: 'u2',
    riskLevel: 'low',
    tags: ['لجان', 'سلامة دوائية'],
  },
];

// ============================================
// MOCK MESSAGES
// ============================================
export const messages: Message[] = [
  {
    id: 'm1',
    caseId: 'c1',
    sender: 'user',
    senderName: 'د. سارة الأحمد',
    content: 'السلام عليكم، نحتاج توضيح حول متطلبات معيار ESR.1 الخاص بتقييم المخاطر المؤسسية. هل يجب أن يشمل التقييم جميع الأقسام أم الأقسام السريرية فقط؟',
    createdAt: '2026-01-15T10:30:00Z',
  },
  {
    id: 'm2',
    caseId: 'c1',
    sender: 'ai',
    senderName: 'مساعد Q-Insight',
    content: 'بناءً على معايير CBAHI الإصدار الرابع، يجب أن يشمل تقييم المخاطر المؤسسية (ESR.1) جميع أقسام المنشأة الصحية بما في ذلك:\n\n1. الأقسام السريرية\n2. الأقسام الإدارية\n3. الخدمات المساندة\n4. البنية التحتية\n\nيُنصح بإجراء تقييم شامل سنوياً مع مراجعات ربع سنوية للمخاطر العالية.',
    createdAt: '2026-01-15T10:31:00Z',
  },
  {
    id: 'm3',
    caseId: 'c1',
    sender: 'reviewer',
    senderName: 'أ. محمد العتيبي',
    content: 'إضافة على ما ذكره المساعد الذكي، أود التأكيد على أهمية توثيق منهجية التقييم المستخدمة وربطها بخطة التحسين المؤسسية.',
    createdAt: '2026-01-16T14:20:00Z',
    isOfficial: true,
  },
];

// ============================================
// MOCK KNOWLEDGE ITEMS
// ============================================
export const knowledgeItems: KnowledgeItem[] = [
  {
    id: 'k1',
    questionAr: 'ما هي متطلبات توثيق الموافقة المستنيرة؟',
    answerAr: 'يجب أن تتضمن الموافقة المستنيرة: شرح الإجراء، المخاطر والفوائد، البدائل المتاحة، توقيع المريض أو الولي، توقيع الشاهد، التاريخ والوقت.',
    pathway: 'patient_safety',
    tags: ['موافقة مستنيرة', 'حقوق المرضى', 'توثيق'],
    viewCount: 245,
    createdAt: '2026-01-01T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['PCC.4', 'PCC.5'],
  },
  {
    id: 'k2',
    questionAr: 'كيف يتم تصنيف الأحداث الجسيمة (Sentinel Events)؟',
    answerAr: 'الأحداث الجسيمة تشمل: الوفاة غير المتوقعة، الجراحة على الموقع الخطأ، احتجاز جسم غريب، خطأ نقل الدم، اختطاف الرضع، الانتحار داخل المنشأة.',
    pathway: 'patient_safety',
    tags: ['أحداث جسيمة', 'سلامة المرضى', 'تصنيف'],
    viewCount: 189,
    createdAt: '2026-01-05T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['PS.1', 'PS.2'],
  },
  {
    id: 'k3',
    questionAr: 'ما هي فترة صلاحية سياسات المستشفى؟',
    answerAr: 'يجب مراجعة السياسات كل 3 سنوات كحد أقصى، أو عند حدوث تغييرات جوهرية في الممارسات أو اللوائح.',
    pathway: 'charters',
    tags: ['سياسات', 'مراجعة', 'صلاحية'],
    viewCount: 312,
    createdAt: '2026-01-03T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['LD.1', 'LD.2'],
  },
  {
    id: 'k4',
    questionAr: 'ما هي خطوات إدارة المخاطر السريرية؟',
    answerAr: 'تشمل: تحديد المخاطر، تقييم الاحتمالية والأثر، وضع خطة استجابة، تنفيذ الإجراءات الوقائية، المراقبة والمراجعة الدورية، وتحديث سجل المخاطر.',
    pathway: 'risk_management',
    tags: ['إدارة مخاطر', 'تقييم', 'سجل مخاطر'],
    viewCount: 278,
    createdAt: '2026-01-07T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['RM.1', 'RM.3'],
  },
  {
    id: 'k5',
    questionAr: 'كيف يتم تشكيل لجنة سلامة المرضى؟',
    answerAr: 'تتكون من: رئيس اللجنة (طبيب أقدم)، ممثل التمريض، مسؤول الجودة، ممثل الصيدلية، مسؤول مكافحة العدوى، وممثل الإدارة. تجتمع شهرياً على الأقل.',
    pathway: 'committees',
    tags: ['لجان', 'سلامة المرضى', 'تشكيل'],
    viewCount: 198,
    createdAt: '2026-01-10T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['LD.5', 'PS.1'],
  },
  {
    id: 'k6',
    questionAr: 'ما هي متطلبات الاعتماد المؤسسي من CBAHI؟',
    answerAr: 'تشمل: استيفاء معايير ESR الأساسية، تحقيق نسبة امتثال لا تقل عن 80%، عدم وجود معايير حرجة غير مستوفاة، وتقديم خطة تحسين للفجوات المحددة.',
    pathway: 'accreditation',
    tags: ['اعتماد', 'CBAHI', 'معايير'],
    viewCount: 456,
    createdAt: '2026-01-02T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['ESR.1', 'ESR.2'],
  },
  {
    id: 'k7',
    questionAr: 'ما الفرق بين الحدث الوشيك والحدث الضار؟',
    answerAr: 'الحدث الوشيك (Near Miss): خطأ وقع لكن لم يصل للمريض. الحدث الضار (Adverse Event): خطأ وصل للمريض وسبب ضرراً. كلاهما يجب الإبلاغ عنه وتحليله.',
    pathway: 'patient_safety',
    tags: ['أحداث', 'إبلاغ', 'تحليل'],
    viewCount: 367,
    createdAt: '2026-01-08T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['PS.3', 'PS.4'],
  },
  {
    id: 'k8',
    questionAr: 'كيف يتم حساب مؤشر معدل العدوى المكتسبة؟',
    answerAr: 'المعادلة: (عدد حالات العدوى المكتسبة ÷ عدد أيام المريض) × 1000. يتم حسابه شهرياً لكل قسم ومقارنته بالمعدلات المرجعية الوطنية والدولية.',
    pathway: 'patient_safety',
    tags: ['مؤشرات', 'عدوى', 'حساب'],
    viewCount: 234,
    createdAt: '2026-01-12T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['IPC.5', 'IPC.6'],
  },
  {
    id: 'k9',
    questionAr: 'ما هي مكونات ميثاق المريض وحقوقه؟',
    answerAr: 'يشمل: الحق في المعرفة، الخصوصية والسرية، المشاركة في القرارات العلاجية، رفض العلاج، الشكوى والتظلم، الحصول على نسخة من السجل الطبي.',
    pathway: 'charters',
    tags: ['حقوق المرضى', 'ميثاق', 'خصوصية'],
    viewCount: 389,
    createdAt: '2026-01-04T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['PCC.1', 'PCC.2'],
  },
  {
    id: 'k10',
    questionAr: 'كيف يتم إعداد تقرير تحليل السبب الجذري (RCA)؟',
    answerAr: 'الخطوات: 1) تحديد الحدث وجمع البيانات 2) رسم مخطط التسلسل الزمني 3) تحديد العوامل المساهمة 4) تحليل الأسباب الجذرية 5) وضع خطة تصحيحية 6) المتابعة والتقييم.',
    pathway: 'risk_management',
    tags: ['RCA', 'تحليل', 'تقرير'],
    viewCount: 421,
    createdAt: '2026-01-06T00:00:00Z',
    isAnonymous: true,
    relatedStandards: ['PS.5', 'RM.2'],
  },
];

// ============================================
// MOCK AUDIT REPORTS
// ============================================
export const auditReports: AuditReport[] = [
  {
    id: 'ar1',
    documentName: 'سياسة مكافحة العدوى',
    documentType: 'policy',
    hospitalId: 'h1',
    uploadedBy: 'u1',
    uploadedAt: '2026-01-15T09:00:00Z',
    status: 'completed',
    complianceScore: 87,
    riskLevel: 'low',
    gaps: [
      {
        id: 'g1',
        standard: 'IPC.3',
        description: 'عدم تحديد مؤشرات أداء قابلة للقياس',
        severity: 'medium',
        suggestion: 'إضافة مؤشرات أداء رئيسية (KPIs) مع أهداف محددة',
      },
      {
        id: 'g2',
        standard: 'IPC.5',
        description: 'نقص في توثيق إجراءات العزل',
        severity: 'low',
        suggestion: 'تفصيل إجراءات العزل حسب نوع العدوى',
      },
    ],
    recommendations: [
      'تحديث قسم مؤشرات الأداء',
      'إضافة ملحق لإجراءات العزل التفصيلية',
    ],
    reviewerId: 'u2',
    reviewedAt: '2026-01-16T11:00:00Z',
  },
  {
    id: 'ar2',
    documentName: 'إجراء التعامل مع الأدوية عالية الخطورة',
    documentType: 'procedure',
    hospitalId: 'h2',
    uploadedBy: 'u1',
    uploadedAt: '2026-01-14T14:30:00Z',
    status: 'in_review',
    complianceScore: 72,
    riskLevel: 'high',
    gaps: [
      {
        id: 'g3',
        standard: 'MM.4',
        description: 'عدم وجود قائمة محدثة للأدوية عالية الخطورة',
        severity: 'high',
        suggestion: 'إرفاق قائمة ISMP المحدثة للأدوية عالية الخطورة',
      },
    ],
  },
];

// ============================================
// MOCK ANALYTICS
// ============================================
export const analyticsSnapshot: AnalyticsSnapshot = {
  id: 'as1',
  date: '2026-01-16',
  totalConsultations: 247,
  pendingReviews: 23,
  avgResponseTime: 3.8,
  riskDistribution: {
    low: 45,
    medium: 32,
    high: 18,
    critical: 5,
  },
  pathwayDistribution: {
    accreditation: 58,
    charters: 34,
    committees: 41,
    patient_safety: 67,
    risk_management: 47,
  },
  topDomains: [
    { domain: 'سلامة المرضى', count: 67 },
    { domain: 'الاعتماد', count: 58 },
    { domain: 'إدارة المخاطر', count: 47 },
    { domain: 'اللجان', count: 41 },
    { domain: 'إدارة المواثيق', count: 34 },
  ],
};

// ============================================
// PATHWAY METADATA
// ============================================
export const pathwayMetadata = {
  accreditation: {
    id: 'accreditation',
    nameAr: 'الاعتماد',
    nameEn: 'Accreditation',
    descriptionAr: 'استشارات معايير الاعتماد CBAHI و JCI',
    icon: 'Award',
    color: 'cyan',
  },
  charters: {
    id: 'charters',
    nameAr: 'إدارة المواثيق',
    nameEn: 'Charters Management',
    descriptionAr: 'مراجعة واعتماد مواثيق اللجان والأدلة التنظيمية',
    icon: 'Scroll',
    color: 'indigo',
  },
  committees: {
    id: 'committees',
    nameAr: 'اللجان',
    nameEn: 'Committees',
    descriptionAr: 'تشكيل ومتابعة لجان الجودة والسلامة',
    icon: 'Users',
    color: 'emerald',
  },
  patient_safety: {
    id: 'patient_safety',
    nameAr: 'سلامة المرضى',
    nameEn: 'Patient Safety',
    descriptionAr: 'الإبلاغ والتحقيق في أحداث السلامة',
    icon: 'Shield',
    color: 'rose',
  },
  risk_management: {
    id: 'risk_management',
    nameAr: 'إدارة المخاطر',
    nameEn: 'Risk Management',
    descriptionAr: 'تحديد وتقييم ومعالجة المخاطر المؤسسية والسريرية',
    icon: 'AlertTriangle',
    color: 'amber',
  },
};

// ============================================
// AI ASSISTANT QUESTIONS (with approval workflow)
// ============================================
export interface AIQuestion {
  id: string;
  question: string;
  aiResponse: string;
  approvedResponse?: string;
  status: 'pending' | 'approved' | 'rejected';
  askedBy: string;
  askedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  hospitalId: string;
}

export const aiQuestions: AIQuestion[] = [
  {
    id: 'aiq1',
    question: 'ما هي متطلبات توثيق الموافقة المستنيرة حسب معايير CBAHI؟',
    aiResponse: 'حسب معايير CBAHI، يجب أن تتضمن الموافقة المستنيرة: 1) شرح واضح للإجراء الطبي 2) المخاطر والمضاعفات المحتملة 3) البدائل العلاجية المتاحة 4) توقيع المريض أو الولي الشرعي 5) توقيع الشاهد 6) التاريخ والوقت 7) اسم الطبيب المعالج.',
    approvedResponse: 'حسب معايير CBAHI، يجب أن تتضمن الموافقة المستنيرة: 1) شرح واضح للإجراء الطبي 2) المخاطر والمضاعفات المحتملة 3) البدائل العلاجية المتاحة 4) توقيع المريض أو الولي الشرعي 5) توقيع الشاهد 6) التاريخ والوقت 7) اسم الطبيب المعالج. يُرجى الرجوع للمعيار PCC.4 للتفاصيل الكاملة.',
    status: 'approved',
    askedBy: 'u1',
    askedAt: '2026-01-15T10:30:00Z',
    reviewedBy: 'u2',
    reviewedAt: '2026-01-15T11:00:00Z',
    hospitalId: 'h1',
  },
  {
    id: 'aiq2',
    question: 'كيف يتم التعامل مع الأحداث الجسيمة (Sentinel Events)؟',
    aiResponse: 'الأحداث الجسيمة تتطلب: 1) الإبلاغ الفوري خلال 24 ساعة 2) تشكيل فريق تحقيق 3) إجراء تحليل السبب الجذري RCA 4) وضع خطة تصحيحية 5) المتابعة والتقييم 6) الإبلاغ للجهات المختصة.',
    status: 'pending',
    askedBy: 'u1',
    askedAt: '2026-01-16T09:00:00Z',
    hospitalId: 'h2',
  },
  {
    id: 'aiq3',
    question: 'ما هي فترة صلاحية السياسات والإجراءات؟',
    aiResponse: 'يجب مراجعة السياسات والإجراءات كل 3 سنوات كحد أقصى، أو عند حدوث تغييرات في اللوائح أو الممارسات السريرية.',
    status: 'pending',
    askedBy: 'u1',
    askedAt: '2026-01-16T14:00:00Z',
    hospitalId: 'h3',
  },
];

// ============================================
// TEMPLATES LIBRARY
// ============================================
export interface Template {
  id: string;
  nameAr: string;
  nameEn: string;
  category: 'quality_tools' | 'follow_up' | 'policies' | 'forms' | 'reports' | 'checklists';
  description: string;
  fileType: 'docx' | 'xlsx' | 'pdf' | 'pptx';
  fileSize: string;
  downloads: number;
  lastUpdated: string;
  tags: string[];
}

export const templateCategories = {
  quality_tools: { nameAr: 'أدوات الجودة', nameEn: 'Quality Tools', icon: 'Wrench', color: 'cyan' },
  follow_up: { nameAr: 'نماذج المتابعة', nameEn: 'Follow-up Forms', icon: 'ClipboardList', color: 'violet' },
  policies: { nameAr: 'نماذج السياسات', nameEn: 'Policy Templates', icon: 'FileText', color: 'emerald' },
  forms: { nameAr: 'النماذج العامة', nameEn: 'General Forms', icon: 'FormInput', color: 'amber' },
  reports: { nameAr: 'نماذج التقارير', nameEn: 'Report Templates', icon: 'BarChart', color: 'rose' },
  checklists: { nameAr: 'قوائم التحقق', nameEn: 'Checklists', icon: 'CheckSquare', color: 'blue' },
};

export const templates: Template[] = [
  // أدوات الجودة
  {
    id: 't1',
    nameAr: 'نموذج تحليل السبب الجذري (RCA)',
    nameEn: 'Root Cause Analysis Template',
    category: 'quality_tools',
    description: 'نموذج شامل لتحليل الأسباب الجذرية للأحداث والمشكلات',
    fileType: 'docx',
    fileSize: '245 KB',
    downloads: 156,
    lastUpdated: '2026-01-10',
    tags: ['RCA', 'تحليل', 'أحداث'],
  },
  {
    id: 't2',
    nameAr: 'نموذج مخطط عظمة السمكة (Fishbone)',
    nameEn: 'Fishbone Diagram Template',
    category: 'quality_tools',
    description: 'أداة لتحليل الأسباب المحتملة للمشكلات',
    fileType: 'pptx',
    fileSize: '1.2 MB',
    downloads: 203,
    lastUpdated: '2026-01-08',
    tags: ['Fishbone', 'إيشيكاوا', 'تحليل'],
  },
  {
    id: 't3',
    nameAr: 'نموذج PDCA للتحسين المستمر',
    nameEn: 'PDCA Cycle Template',
    category: 'quality_tools',
    description: 'نموذج دورة التخطيط والتنفيذ والتحقق والتصرف',
    fileType: 'xlsx',
    fileSize: '180 KB',
    downloads: 178,
    lastUpdated: '2026-01-12',
    tags: ['PDCA', 'تحسين مستمر', 'دورة ديمنج'],
  },
  {
    id: 't4',
    nameAr: 'نموذج FMEA لتحليل المخاطر',
    nameEn: 'FMEA Template',
    category: 'quality_tools',
    description: 'تحليل أنماط الفشل وآثارها',
    fileType: 'xlsx',
    fileSize: '320 KB',
    downloads: 134,
    lastUpdated: '2026-01-05',
    tags: ['FMEA', 'مخاطر', 'تحليل'],
  },
  {
    id: 't4b',
    nameAr: 'نموذج مخطط باريتو (Pareto Chart)',
    nameEn: 'Pareto Chart Template',
    category: 'quality_tools',
    description: 'أداة لتحديد أهم الأسباب التي تؤثر على المشكلة باستخدام قاعدة 80/20',
    fileType: 'xlsx',
    fileSize: '210 KB',
    downloads: 189,
    lastUpdated: '2026-01-15',
    tags: ['باريتو', '80/20', 'تحليل بيانات'],
  },
  {
    id: 't4c',
    nameAr: 'نموذج خريطة التدفق (Flowchart)',
    nameEn: 'Process Flowchart Template',
    category: 'quality_tools',
    description: 'نموذج لرسم خرائط العمليات وتحديد نقاط التحسين والاختناقات',
    fileType: 'pptx',
    fileSize: '890 KB',
    downloads: 267,
    lastUpdated: '2026-01-11',
    tags: ['خريطة تدفق', 'عمليات', 'تحسين'],
  },
  {
    id: 't4d',
    nameAr: 'نموذج تحليل SWOT',
    nameEn: 'SWOT Analysis Template',
    category: 'quality_tools',
    description: 'تحليل نقاط القوة والضعف والفرص والتهديدات للمنشأة الصحية',
    fileType: 'pptx',
    fileSize: '1.5 MB',
    downloads: 221,
    lastUpdated: '2026-01-09',
    tags: ['SWOT', 'تحليل استراتيجي', 'تخطيط'],
  },
  {
    id: 't4e',
    nameAr: 'نموذج مخطط التحكم (Control Chart)',
    nameEn: 'Control Chart Template',
    category: 'quality_tools',
    description: 'أداة إحصائية لمراقبة استقرار العمليات وتحديد التباينات غير الطبيعية',
    fileType: 'xlsx',
    fileSize: '275 KB',
    downloads: 145,
    lastUpdated: '2026-01-07',
    tags: ['مخطط تحكم', 'SPC', 'إحصاء'],
  },
  {
    id: 't4f',
    nameAr: 'نموذج 5 لماذا (5 Whys)',
    nameEn: '5 Whys Analysis Template',
    category: 'quality_tools',
    description: 'أداة بسيطة وفعالة للوصول إلى السبب الجذري بطرح سؤال لماذا 5 مرات',
    fileType: 'docx',
    fileSize: '120 KB',
    downloads: 298,
    lastUpdated: '2026-01-14',
    tags: ['5 Whys', 'سبب جذري', 'تحليل'],
  },
  {
    id: 't4g',
    nameAr: 'نموذج مصفوفة الأولويات',
    nameEn: 'Priority Matrix Template',
    category: 'quality_tools',
    description: 'مصفوفة لتحديد أولويات المشاريع والمبادرات بناءً على التأثير وسهولة التنفيذ',
    fileType: 'xlsx',
    fileSize: '195 KB',
    downloads: 176,
    lastUpdated: '2026-01-06',
    tags: ['أولويات', 'مصفوفة', 'قرارات'],
  },
  {
    id: 't4h',
    nameAr: 'نموذج Gemba Walk',
    nameEn: 'Gemba Walk Checklist',
    category: 'quality_tools',
    description: 'قائمة مراجعة لجولات الجمبا الميدانية لرصد فرص التحسين في بيئة العمل',
    fileType: 'pdf',
    fileSize: '340 KB',
    downloads: 163,
    lastUpdated: '2026-01-13',
    tags: ['Gemba', 'جولة ميدانية', 'لين'],
  },
  // نماذج المتابعة
  {
    id: 't5',
    nameAr: 'نموذج متابعة خطط التحسين',
    nameEn: 'Improvement Plan Follow-up',
    category: 'follow_up',
    description: 'متابعة تنفيذ خطط التحسين والإجراءات التصحيحية',
    fileType: 'xlsx',
    fileSize: '156 KB',
    downloads: 245,
    lastUpdated: '2026-01-14',
    tags: ['متابعة', 'خطط تحسين', 'تصحيحية'],
  },
  {
    id: 't6',
    nameAr: 'نموذج متابعة مؤشرات الأداء',
    nameEn: 'KPI Tracking Template',
    category: 'follow_up',
    description: 'متابعة وتحليل مؤشرات الأداء الرئيسية',
    fileType: 'xlsx',
    fileSize: '280 KB',
    downloads: 312,
    lastUpdated: '2026-01-13',
    tags: ['KPI', 'مؤشرات', 'أداء'],
  },
  {
    id: 't7',
    nameAr: 'نموذج متابعة التوصيات',
    nameEn: 'Recommendations Follow-up',
    category: 'follow_up',
    description: 'متابعة تنفيذ توصيات التدقيق والمراجعة',
    fileType: 'docx',
    fileSize: '125 KB',
    downloads: 189,
    lastUpdated: '2026-01-11',
    tags: ['توصيات', 'تدقيق', 'متابعة'],
  },
  // نماذج السياسات
  {
    id: 't8',
    nameAr: 'قالب السياسة العامة',
    nameEn: 'General Policy Template',
    category: 'policies',
    description: 'قالب موحد لكتابة السياسات المؤسسية',
    fileType: 'docx',
    fileSize: '98 KB',
    downloads: 456,
    lastUpdated: '2026-01-15',
    tags: ['سياسة', 'قالب', 'موحد'],
  },
  {
    id: 't10',
    nameAr: 'نموذج مراجعة السياسات',
    nameEn: 'Policy Review Form',
    category: 'policies',
    description: 'نموذج لتوثيق مراجعة السياسات وإبداء الملاحظات',
    fileType: 'docx',
    fileSize: '85 KB',
    downloads: 267,
    lastUpdated: '2026-01-09',
    tags: ['مراجعة', 'ملاحظات', 'سياسات'],
  },
  // قوائم التحقق
  {
    id: 't12',
    nameAr: 'قائمة تحقق سلامة المرضى',
    nameEn: 'Patient Safety Checklist',
    category: 'checklists',
    description: 'قائمة التحقق من معايير سلامة المرضى',
    fileType: 'pdf',
    fileSize: '156 KB',
    downloads: 423,
    lastUpdated: '2026-01-12',
    tags: ['سلامة', 'مرضى', 'تحقق'],
  },
  // نماذج التقارير
  {
    id: 't13',
    nameAr: 'نموذج التقرير الشهري للجودة',
    nameEn: 'Monthly Quality Report',
    category: 'reports',
    description: 'قالب التقرير الشهري لإدارة الجودة',
    fileType: 'pptx',
    fileSize: '2.1 MB',
    downloads: 298,
    lastUpdated: '2026-01-15',
    tags: ['تقرير', 'شهري', 'جودة'],
  },
];

// ============================================
// CLINICAL GUIDELINES
// ============================================
export interface ClinicalGuideline {
  id: string;
  titleAr: string;
  titleEn: string;
  specialty: 'emergency' | 'surgery' | 'internal' | 'pediatrics' | 'obstetrics' | 'icu' | 'infection_control' | 'pharmacy';
  evidenceLevel: 'A' | 'B' | 'C';
  summary: string;
  keyPoints: string[];
  lastUpdated: string;
  version: string;
  source: string;
  views: number;
  bookmarks: number;
  hasFlowchart: boolean;
  isNew: boolean;
  tags: string[];
}

export const specialtyCategories = {
  emergency: { nameAr: 'الطوارئ', nameEn: 'Emergency', icon: 'Siren', color: 'rose' },
  surgery: { nameAr: 'الجراحة', nameEn: 'Surgery', icon: 'Scissors', color: 'violet' },
  internal: { nameAr: 'الباطنة', nameEn: 'Internal Medicine', icon: 'Stethoscope', color: 'cyan' },
  pediatrics: { nameAr: 'الأطفال', nameEn: 'Pediatrics', icon: 'Baby', color: 'amber' },
  obstetrics: { nameAr: 'النساء والولادة', nameEn: 'Obstetrics', icon: 'Heart', color: 'pink' },
  icu: { nameAr: 'العناية المركزة', nameEn: 'ICU', icon: 'Activity', color: 'red' },
  infection_control: { nameAr: 'مكافحة العدوى', nameEn: 'Infection Control', icon: 'Shield', color: 'emerald' },
  pharmacy: { nameAr: 'الصيدلة', nameEn: 'Pharmacy', icon: 'Pill', color: 'blue' },
};

export const evidenceLevels = {
  A: { label: 'مستوى A', description: 'أدلة قوية من تجارب عشوائية متعددة', color: 'emerald' },
  B: { label: 'مستوى B', description: 'أدلة متوسطة من دراسات محدودة', color: 'amber' },
  C: { label: 'مستوى C', description: 'توصيات خبراء أو دراسات رصدية', color: 'rose' },
};

export const clinicalGuidelines: ClinicalGuideline[] = [
  {
    id: 'cg1',
    titleAr: 'بروتوكول إنعاش القلب الرئوي للبالغين',
    titleEn: 'Adult CPR Protocol',
    specialty: 'emergency',
    evidenceLevel: 'A',
    summary: 'إرشادات شاملة لإنعاش القلب الرئوي للبالغين وفق أحدث توصيات AHA 2025، تشمل خوارزمية التعامل مع السكتة القلبية.',
    keyPoints: [
      'ابدأ الضغطات الصدرية خلال 10 ثوانٍ من التعرف على السكتة',
      'معدل الضغط: 100-120 ضغطة/دقيقة',
      'عمق الضغط: 5-6 سم للبالغين',
      'نسبة الضغط للتنفس: 30:2',
      'استخدم جهاز الصدمات الكهربائية في أسرع وقت',
    ],
    lastUpdated: '2026-01-15',
    version: '3.2',
    source: 'AHA Guidelines 2025',
    views: 1250,
    bookmarks: 89,
    hasFlowchart: true,
    isNew: false,
    tags: ['CPR', 'إنعاش', 'طوارئ', 'سكتة قلبية'],
  },
  {
    id: 'cg2',
    titleAr: 'بروتوكول التعامل مع الصدمة الإنتانية',
    titleEn: 'Septic Shock Management Protocol',
    specialty: 'icu',
    evidenceLevel: 'A',
    summary: 'خوارزمية التعرف المبكر والتعامل مع الصدمة الإنتانية وفق حزمة Surviving Sepsis Campaign المحدثة.',
    keyPoints: [
      'قياس اللاكتات خلال ساعة من الاشتباه',
      'سحب مزارع الدم قبل المضادات الحيوية',
      'بدء المضادات الحيوية واسعة الطيف خلال ساعة',
      'إعطاء 30 مل/كغ سوائل بلورية خلال 3 ساعات',
      'استخدام الفازوبريسورز إذا استمر انخفاض الضغط',
    ],
    lastUpdated: '2026-01-20',
    version: '2.1',
    source: 'Surviving Sepsis Campaign 2026',
    views: 980,
    bookmarks: 67,
    hasFlowchart: true,
    isNew: true,
    tags: ['sepsis', 'صدمة', 'عناية مركزة', 'إنتان'],
  },
  {
    id: 'cg3',
    titleAr: 'إرشادات الوقاية من العدوى الجراحية',
    titleEn: 'Surgical Site Infection Prevention',
    specialty: 'surgery',
    evidenceLevel: 'A',
    summary: 'إجراءات الوقاية من عدوى الموقع الجراحي قبل وأثناء وبعد العملية.',
    keyPoints: [
      'الاستحمام بالكلورهيكسيدين قبل العملية',
      'إزالة الشعر بالقص وليس الحلاقة',
      'المضاد الحيوي الوقائي خلال 60 دقيقة قبل الشق',
      'الحفاظ على حرارة الجسم > 36°C',
      'التحكم في سكر الدم < 200 mg/dL',
    ],
    lastUpdated: '2026-01-10',
    version: '4.0',
    source: 'CDC Guidelines 2026',
    views: 756,
    bookmarks: 45,
    hasFlowchart: false,
    isNew: false,
    tags: ['جراحة', 'عدوى', 'وقاية', 'SSI'],
  },
  {
    id: 'cg4',
    titleAr: 'بروتوكول علاج الحماض الكيتوني السكري',
    titleEn: 'Diabetic Ketoacidosis Protocol',
    specialty: 'internal',
    evidenceLevel: 'A',
    summary: 'خوارزمية تشخيص وعلاج الحماض الكيتوني السكري للبالغين في قسم الطوارئ والعناية المركزة.',
    keyPoints: [
      'تأكيد التشخيص: سكر > 250، pH < 7.3، بيكربونات < 18',
      'بدء السوائل الوريدية: 1-1.5 لتر/ساعة أولاً',
      'الأنسولين الوريدي: 0.1 وحدة/كغ/ساعة',
      'تعويض البوتاسيوم إذا < 5.2 mEq/L',
      'مراقبة السكر والغازات كل 1-2 ساعة',
    ],
    lastUpdated: '2026-01-05',
    version: '2.5',
    source: 'ADA Standards 2025',
    views: 623,
    bookmarks: 38,
    hasFlowchart: true,
    isNew: false,
    tags: ['سكري', 'DKA', 'حماض', 'طوارئ'],
  },
  {
    id: 'cg5',
    titleAr: 'إرشادات علاج الالتهاب الرئوي عند الأطفال',
    titleEn: 'Pediatric Pneumonia Treatment Guidelines',
    specialty: 'pediatrics',
    evidenceLevel: 'B',
    summary: 'تشخيص وعلاج الالتهاب الرئوي المكتسب من المجتمع عند الأطفال.',
    keyPoints: [
      'الأموكسيسيلين خط أول للحالات غير المعقدة',
      'جرعة عالية: 90 مغ/كغ/يوم مقسمة على جرعتين',
      'مدة العلاج: 5-7 أيام للحالات البسيطة',
      'معايير الإدخال: SpO2 < 92%، صعوبة التنفس الشديدة',
      'لا حاجة للأشعة الروتينية للمتابعة',
    ],
    lastUpdated: '2025-12-20',
    version: '3.0',
    source: 'IDSA/PIDS Guidelines 2026',
    views: 534,
    bookmarks: 29,
    hasFlowchart: true,
    isNew: false,
    tags: ['أطفال', 'التهاب رئوي', 'مضادات حيوية'],
  },
  {
    id: 'cg6',
    titleAr: 'بروتوكول نزيف ما بعد الولادة',
    titleEn: 'Postpartum Hemorrhage Protocol',
    specialty: 'obstetrics',
    evidenceLevel: 'A',
    summary: 'التعامل الطارئ مع نزيف ما بعد الولادة وخوارزمية التصعيد.',
    keyPoints: [
      'تعريف: فقدان > 500 مل بعد الولادة الطبيعية',
      'تدليك الرحم + أوكسيتوسين 10 وحدات عضلي',
      'ميزوبروستول 800 ميكروغرام تحت اللسان',
      'حمض الترانيكساميك 1 غم وريدي خلال 3 ساعات',
      'تفعيل بروتوكول نقل الدم الضخم إذا لزم',
    ],
    lastUpdated: '2026-01-25',
    version: '2.8',
    source: 'ACOG Practice Bulletin 2026',
    views: 445,
    bookmarks: 34,
    hasFlowchart: true,
    isNew: true,
    tags: ['نساء وولادة', 'نزيف', 'طوارئ', 'PPH'],
  },
  {
    id: 'cg7',
    titleAr: 'إرشادات نظافة اليدين',
    titleEn: 'Hand Hygiene Guidelines',
    specialty: 'infection_control',
    evidenceLevel: 'A',
    summary: 'اللحظات الخمس لنظافة اليدين وتقنيات الغسل والتعقيم الصحيحة.',
    keyPoints: [
      'قبل ملامسة المريض',
      'قبل الإجراء التعقيمي',
      'بعد التعرض لسوائل الجسم',
      'بعد ملامسة المريض',
      'بعد ملامسة محيط المريض',
    ],
    lastUpdated: '2025-11-15',
    version: '5.0',
    source: 'WHO Guidelines 2026',
    views: 2100,
    bookmarks: 156,
    hasFlowchart: false,
    isNew: false,
    tags: ['مكافحة عدوى', 'نظافة يدين', 'WHO'],
  },
  {
    id: 'cg8',
    titleAr: 'بروتوكول صرف الأدوية عالية الخطورة',
    titleEn: 'High-Alert Medications Protocol',
    specialty: 'pharmacy',
    evidenceLevel: 'B',
    summary: 'إجراءات السلامة عند صرف وإعطاء الأدوية عالية الخطورة.',
    keyPoints: [
      'التحقق المزدوج من الجرعة والمريض',
      'استخدام ملصقات تحذيرية واضحة',
      'فصل الأدوية المتشابهة في الاسم أو الشكل',
      'حدود الجرعات القصوى في النظام الإلكتروني',
      'توثيق المراجعة الصيدلانية',
    ],
    lastUpdated: '2026-01-18',
    version: '3.5',
    source: 'ISMP Guidelines 2026',
    views: 678,
    bookmarks: 52,
    hasFlowchart: false,
    isNew: true,
    tags: ['صيدلة', 'أدوية خطرة', 'سلامة دوائية'],
  },
];

// ============================================
// CONSULTANT ANALYTICS STATS
// ============================================
export interface ConsultantStat {
  id: string;
  nameAr: string;
  specialty: string;
  specialtyLabel: string;
  specialtyColor: string;
  avatar: string;
  totalAssigned: number;
  answered: number;
  pending: number;
  inReview: number;
  avgResponseHours: number;
  satisfactionScore: number;
  thisMonth: number;
  lastMonth: number;
  recentConsultations: { id: string; subject: string; hospital: string; status: string; date: string; pathway: string }[];
}

export const consultantStats: ConsultantStat[] = [
  {
    id: 'cs1',
    nameAr: 'أ. محمد العتيبي',
    specialty: 'accreditation',
    specialtyLabel: 'الاعتماد',
    specialtyColor: 'cyan',
    avatar: 'م',
    totalAssigned: 87,
    answered: 71,
    pending: 9,
    inReview: 7,
    avgResponseHours: 18,
    satisfactionScore: 4.7,
    thisMonth: 23,
    lastMonth: 19,
    recentConsultations: [
      { id: 'rc1', subject: 'استفسار حول معيار ESR.1', hospital: 'مستشفى الملك فهد العام', status: 'answered', date: '2026-04-10', pathway: 'الاعتماد' },
      { id: 'rc2', subject: 'متطلبات توثيق سجلات CBAHI', hospital: 'مستشفى رابغ العام', status: 'in_review', date: '2026-04-09', pathway: 'الاعتماد' },
      { id: 'rc3', subject: 'معايير اعتماد قسم الطوارئ', hospital: 'مجمع الملك عبدالله الطبي', status: 'pending', date: '2026-04-08', pathway: 'الاعتماد' },
    ],
  },
  {
    id: 'cs2',
    nameAr: 'أ. خالد منصور',
    specialty: 'risk_management',
    specialtyLabel: 'إدارة المخاطر',
    specialtyColor: 'amber',
    avatar: 'خ',
    totalAssigned: 64,
    answered: 52,
    pending: 7,
    inReview: 5,
    avgResponseHours: 26,
    satisfactionScore: 4.4,
    thisMonth: 17,
    lastMonth: 21,
    recentConsultations: [
      { id: 'rc4', subject: 'تقييم مخاطر قسم العناية المركزة', hospital: 'مستشفى العزيزية للأطفال', status: 'answered', date: '2026-04-11', pathway: 'إدارة المخاطر' },
      { id: 'rc5', subject: 'إجراءات التحقيق في الحوادث الحرجة', hospital: 'مستشفى العيون', status: 'in_review', date: '2026-04-10', pathway: 'إدارة المخاطر' },
    ],
  },
  {
    id: 'cs3',
    nameAr: 'د. ريم الحارثي',
    specialty: 'patient_safety',
    specialtyLabel: 'سلامة المرضى',
    specialtyColor: 'rose',
    avatar: 'ر',
    totalAssigned: 95,
    answered: 80,
    pending: 10,
    inReview: 5,
    avgResponseHours: 14,
    satisfactionScore: 4.9,
    thisMonth: 29,
    lastMonth: 25,
    recentConsultations: [
      { id: 'rc6', subject: 'بروتوكول الوقاية من السقوط', hospital: 'مجمع إرادة والصحة النفسية', status: 'answered', date: '2026-04-11', pathway: 'سلامة المرضى' },
      { id: 'rc7', subject: 'معايير التعرف على هوية المريض', hospital: 'مستشفى الملك فهد العام', status: 'answered', date: '2026-04-09', pathway: 'سلامة المرضى' },
      { id: 'rc8', subject: 'إجراءات الدواء الصحيح للمريض الصحيح', hospital: 'مركز الرعاية الصحية الأولية - بريمان', status: 'pending', date: '2026-04-08', pathway: 'سلامة المرضى' },
    ],
  },
  {
    id: 'cs4',
    nameAr: 'أ. سلطان الغامدي',
    specialty: 'committees',
    specialtyLabel: 'اللجان',
    specialtyColor: 'emerald',
    avatar: 'س',
    totalAssigned: 48,
    answered: 38,
    pending: 6,
    inReview: 4,
    avgResponseHours: 32,
    satisfactionScore: 4.2,
    thisMonth: 12,
    lastMonth: 14,
    recentConsultations: [
      { id: 'rc9', subject: 'تشكيل لجنة سلامة المرضى', hospital: 'مستشفى رابغ العام', status: 'in_review', date: '2026-04-10', pathway: 'اللجان' },
      { id: 'rc10', subject: 'صلاحيات لجنة العدوى', hospital: 'مستشفى العزيزية للأطفال', status: 'answered', date: '2026-04-07', pathway: 'اللجان' },
    ],
  },
  {
    id: 'cs5',
    nameAr: 'د. هند الشمري',
    specialty: 'charters_management',
    specialtyLabel: 'إدارة المواثيق',
    specialtyColor: 'violet',
    avatar: 'هـ',
    totalAssigned: 55,
    answered: 44,
    pending: 8,
    inReview: 3,
    avgResponseHours: 22,
    satisfactionScore: 4.6,
    thisMonth: 15,
    lastMonth: 16,
    recentConsultations: [
      { id: 'rc11', subject: 'مواثيق حقوق المرضى والأسرة', hospital: 'مجمع الملك عبدالله الطبي', status: 'answered', date: '2026-04-11', pathway: 'إدارة المواثيق' },
      { id: 'rc12', subject: 'ميثاق صلاحيات الطبيب المعالج', hospital: 'مستشفى العيون', status: 'pending', date: '2026-04-09', pathway: 'إدارة المواثيق' },
    ],
  },
];

// ============================================
// HOSPITAL CONSULTATION STATS
// ============================================
export interface HospitalConsultationStat {
  hospitalId: string;
  total: number;
  bySpecialty: Record<string, number>;
  answered: number;
  pending: number;
  avgResponseHours: number;
  trend: number;
}

export const hospitalConsultationStats: HospitalConsultationStat[] = [
  { hospitalId: 'h1', total: 52, answered: 43, pending: 9, avgResponseHours: 20, trend: 12, bySpecialty: { accreditation: 18, risk_management: 10, patient_safety: 14, committees: 5, charters_management: 5 } },
  { hospitalId: 'h2', total: 39, answered: 31, pending: 8, avgResponseHours: 25, trend: -3, bySpecialty: { accreditation: 12, risk_management: 8, patient_safety: 11, committees: 4, charters_management: 4 } },
  { hospitalId: 'h3', total: 28, answered: 23, pending: 5, avgResponseHours: 18, trend: 7,  bySpecialty: { accreditation: 9, risk_management: 5, patient_safety: 8, committees: 3, charters_management: 3 } },
  { hospitalId: 'h4', total: 19, answered: 15, pending: 4, avgResponseHours: 30, trend: 2,  bySpecialty: { accreditation: 6, risk_management: 4, patient_safety: 4, committees: 3, charters_management: 2 } },
  { hospitalId: 'h5', total: 14, answered: 10, pending: 4, avgResponseHours: 38, trend: -5, bySpecialty: { accreditation: 5, risk_management: 3, patient_safety: 3, committees: 2, charters_management: 1 } },
  { hospitalId: 'h6', total: 22, answered: 18, pending: 4, avgResponseHours: 22, trend: 5,  bySpecialty: { accreditation: 7, risk_management: 4, patient_safety: 6, committees: 3, charters_management: 2 } },
  { hospitalId: 'phc1', total: 11, answered: 9,  pending: 2, avgResponseHours: 24, trend: 8,  bySpecialty: { accreditation: 4, risk_management: 2, patient_safety: 3, committees: 1, charters_management: 1 } },
  { hospitalId: 'phc2', total: 8,  answered: 7,  pending: 1, avgResponseHours: 19, trend: 3,  bySpecialty: { accreditation: 3, risk_management: 2, patient_safety: 2, committees: 1, charters_management: 0 } },
  { hospitalId: 'phc3', total: 6,  answered: 5,  pending: 1, avgResponseHours: 28, trend: 1,  bySpecialty: { accreditation: 2, risk_management: 1, patient_safety: 2, committees: 1, charters_management: 0 } },
];
