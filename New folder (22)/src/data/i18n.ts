import { Language } from '../types/scheme.js';

export interface UiStrings {
  brandName: string;
  tagline: string;
  nav: {
    home: string;
    dashboard: string;
    schemes: string;
    fitCheck: string;
    documents: string;
    offices: string;
    tracker: string;
    print: string;
    assistant: string;
    about: string;
  };
  actions: {
    findMyScheme: string;
    continueChecklist: string;
    startFitCheck: string;
    openChecklist: string;
    printChecklist: string;
    askAssistant: string;
    back: string;
    next: string;
    clearFilters: string;
    resetDemo: string;
    viewOfficialSource: string;
    copyAnswer: string;
    copied: string;
    readAloud: string;
    stopReading: string;
    saveAsAction: string;
    helperMode: string;
    simpleMode: string;
  };
  labels: {
    demoBadge: string;
    liveBadge: string;
    verifiedOn: string;
    explanatoryTranslation: string;
    stateScheme: string;
    centralScheme: string;
    privacyWarning: string;
    disclaimerShort: string;
    disclaimerFull: string;
    mayFit: string;
    checkOneMore: string;
    notEnoughInfo: string;
    needsLocalConfirmation: string;
  };
  landing: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    trustNote: string;
    howItWorksTitle: string;
    howItWorksSub: string;
    categoriesTitle: string;
    privacyTitle: string;
    faqTitle: string;
  };
  fitCheck: {
    title: string;
    subtitle: string;
    stepOf: string;
    whyAskedLabel: string;
    resultHeading: string;
    matchedHeading: string;
    uncertainHeading: string;
    mismatchHeading: string;
    unansweredHeading: string;
    nextActionHeading: string;
    restartCheck: string;
  };
  documents: {
    title: string;
    subtitle: string;
    summaryReady: string;
    summaryNeedsCheck: string;
    summaryPending: string;
    statuses: {
      ready: string;
      needs_checking: string;
      not_available: string;
      not_applicable: string;
      unsure: string;
    };
  };
  tracker: {
    title: string;
    subtitle: string;
    localOnlyNotice: string;
    statuses: {
      not_started: string;
      preparing_documents: string;
      ready_to_apply: string;
      submitted: string;
      waiting_for_response: string;
      need_clarification: string;
      need_to_contact_authority: string;
      completed: string;
    };
  };
  helperBar: {
    title: string;
    desc: string;
    exit: string;
  };
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    brandName: 'Sahayata Path',
    tagline: 'From uncertainty to clear next steps.',
    nav: {
      home: 'Home',
      dashboard: 'Dashboard',
      schemes: 'Schemes',
      fitCheck: 'Fit Check',
      documents: 'Documents',
      offices: 'Offices',
      tracker: 'Follow-up',
      print: 'Print Checklist',
      assistant: 'Assistant',
      about: 'Research & Demo',
    },
    actions: {
      findMyScheme: 'Find My Scheme',
      continueChecklist: 'Continue My Checklist',
      startFitCheck: 'Start Guided Fit Check',
      openChecklist: 'Open Document Checklist',
      printChecklist: 'Print 1-Page Checklist',
      askAssistant: 'Ask Sahayata Assistant',
      back: 'Back',
      next: 'Next',
      clearFilters: 'Clear filters',
      resetDemo: 'Reset saved demo progress',
      viewOfficialSource: 'Official Source',
      copyAnswer: 'Copy',
      copied: 'Copied',
      readAloud: 'Read aloud',
      stopReading: 'Stop',
      saveAsAction: 'Add to action checklist',
      helperMode: 'Help someone with this checklist',
      simpleMode: 'Simple language',
    },
    labels: {
      demoBadge: 'DEMO DATA — illustrative records, not live government information',
      liveBadge: 'LIVE API — myScheme connected',
      verifiedOn: 'Last verified',
      explanatoryTranslation: 'Explanatory translation — confirm wording on official source',
      stateScheme: 'State Scheme',
      centralScheme: 'Central Scheme',
      privacyWarning: 'Never enter Aadhaar numbers, full bank account numbers, OTPs, passwords, or ID photos.',
      disclaimerShort: 'Guidance prototype only — not a government portal or approval decision.',
      disclaimerFull:
        'Sahayata Path is an independent guidance prototype. It is not a government portal and does not approve applications or determine final eligibility. Information must be confirmed through the relevant official authority.',
      mayFit: 'MAY FIT',
      checkOneMore: 'CHECK ONE MORE CONDITION',
      notEnoughInfo: 'NOT ENOUGH INFORMATION',
      needsLocalConfirmation: 'Office details need confirmation from an official source.',
    },
    landing: {
      eyebrow: 'Independent Civic Guidance Prototype · Kolkata, West Bengal',
      headline: 'Your next step towards the support you may be eligible for.',
      subheadline:
        'Understand what to check, what to prepare, where to go and what to do next — before unnecessary paperwork, fees, or repeated visits.',
      trustNote:
        'No login needed. No Aadhaar or bank numbers collected. Works on screen, on paper, and with a local helper.',
      howItWorksTitle: 'Six stages from hearing about a scheme to follow-up',
      howItWorksSub:
        'Unlike a generic scheme directory, Sahayata Path guides the difficult steps after discovery.',
      categoriesTitle: 'Explore curated welfare categories',
      privacyTitle: 'Built for privacy, clarity, and official verification',
      faqTitle: 'Frequently asked questions',
    },
    fitCheck: {
      title: 'Guided Scheme Fit Check',
      subtitle: 'Answer a few non-sensitive questions. You can pick "I don’t know" at any step.',
      stepOf: 'Question',
      whyAskedLabel: 'Why this question is asked',
      resultHeading: 'Guidance Result (Never Official Approval)',
      matchedHeading: 'Conditions that appear consistent',
      uncertainHeading: 'Conditions needing confirmation',
      mismatchHeading: 'Conditions that may differ from official rules',
      unansweredHeading: 'Questions not yet answered',
      nextActionHeading: 'Recommended next action',
      restartCheck: 'Review or change answers',
    },
    documents: {
      title: 'Document Preparation & Match Checklist',
      subtitle: 'Check name spellings, ration card categories, and Aadhaar–bank seeding before paying for photocopies.',
      summaryReady: 'Ready',
      summaryNeedsCheck: 'Needs checking',
      summaryPending: 'Missing / Unsure',
      statuses: {
        ready: 'Ready',
        needs_checking: 'Needs checking',
        not_available: 'Not available',
        not_applicable: 'Not applicable',
        unsure: 'I am unsure',
      },
    },
    tracker: {
      title: 'Application Preparation & Personal Follow-up',
      subtitle: 'Keep track of your own progress after applying. This is stored only in your browser.',
      localOnlyNotice:
        'Personal progress tracker only — NOT connected to any live government application status database.',
      statuses: {
        not_started: 'Not started',
        preparing_documents: 'Preparing documents',
        ready_to_apply: 'Ready to apply',
        submitted: 'Submitted',
        waiting_for_response: 'Waiting for response',
        need_clarification: 'Need clarification',
        need_to_contact_authority: 'Need to contact the authority',
        completed: 'Completed',
      },
    },
    helperBar: {
      title: 'Community Helper Mode is ON',
      desc: 'Larger text and calm step-by-step view for assisting a resident, neighbour, or elderly family member. Helpers do not represent the government and cannot confirm eligibility.',
      exit: 'Exit helper mode',
    },
  },
  bn: {
    brandName: 'সহায়তা পথ',
    tagline: 'অনিশ্চয়তা থেকে স্পষ্ট পরবর্তী পদক্ষেপে।',
    nav: {
      home: 'হোম',
      dashboard: 'ড্যাশবোর্ড',
      schemes: 'প্রকল্পসমূহ',
      fitCheck: 'ফিট-চেক',
      documents: 'নথিপত্র',
      offices: 'অফিস',
      tracker: 'ফলো-আপ',
      print: 'প্রিন্ট চেকলিস্ট',
      assistant: 'সহায়ক',
      about: 'গবেষণা ও ডেমো',
    },
    actions: {
      findMyScheme: 'আমার প্রকল্প খুঁজুন',
      continueChecklist: 'আমার চেকলিস্ট চালিয়ে যান',
      startFitCheck: 'নির্দেশিত ফিট-চেক শুরু করুন',
      openChecklist: 'নথিপত্র চেকলিস্ট খুলুন',
      printChecklist: '১-পৃষ্ঠার চেকলিস্ট প্রিন্ট করুন',
      askAssistant: 'সহায়তা অ্যাসিস্ট্যান্টকে জিজ্ঞাসা করুন',
      back: 'পিছনে',
      next: 'পরবর্তী',
      clearFilters: 'ফিল্টার মুছুন',
      resetDemo: 'সংরক্ষিত ডেমো তথ্য মুছুন',
      viewOfficialSource: 'সরকারি সূত্র',
      copyAnswer: 'কপি',
      copied: 'কপি হয়েছে',
      readAloud: 'শুনে নিন',
      stopReading: 'থামান',
      saveAsAction: 'অ্যাকশন চেকলিস্টে যোগ করুন',
      helperMode: 'অন্য কাউকে সাহায্য করুন',
      simpleMode: 'সহজ ভাষা',
    },
    labels: {
      demoBadge: 'ডেমো তথ্য — উদাহরণস্বরূপ রেকর্ড, সরাসরি সরকারি তথ্য নয়',
      liveBadge: 'লাইভ API — myScheme সংযুক্ত',
      verifiedOn: 'সর্বশেষ যাচাই',
      explanatoryTranslation: 'ব্যাখ্যামূলক অনুবাদ — সরকারি সূত্রে মূল ভাষা যাচাই করুন',
      stateScheme: 'রাজ্য প্রকল্প',
      centralScheme: 'কেন্দ্রীয় প্রকল্প',
      privacyWarning: 'কখনোই আধার নম্বর, পুরো ব্যাঙ্ক অ্যাকাউন্ট নম্বর, ওটিপি, পাসওয়ার্ড বা পরিচয়পত্রের ছবি দেবেন না।',
      disclaimerShort: 'শুধুমাত্র সহায়তা প্রোটোটাইপ — এটি সরকারি পোর্টাল বা অনুমোদন নয়।',
      disclaimerFull:
        'সহায়তা পথ একটি স্বাধীন সহায়তা প্রোটোটাইপ। এটি কোনো সরকারি পোর্টাল নয় এবং আবেদন অনুমোদন বা চূড়ান্ত যোগ্যতা নির্ধারণ করে না। সব তথ্য সংশ্লিষ্ট সরকারি দপ্তরে যাচাই করতে হবে।',
      mayFit: 'সম্ভবত প্রযোজ্য (MAY FIT)',
      checkOneMore: 'আরও একটি শর্ত যাচাই করুন',
      notEnoughInfo: 'পর্যাপ্ত তথ্য নেই',
      needsLocalConfirmation: 'অফিসের বিবরণ সরকারি সূত্র থেকে নিশ্চিত করা প্রয়োজন।',
    },
    landing: {
      eyebrow: 'স্বাধীন নাগরিক সহায়তা প্রোটোটাইপ · কলকাতা, পশ্চিমবঙ্গ',
      headline: 'আপনার জন্য প্রযোজ্য হতে পারে এমন সহায়তার দিকে পরবর্তী স্পষ্ট পদক্ষেপ।',
      subheadline:
        'অপ্রয়োজনীয় কাগজপত্র, খরচ বা বারবার যাওয়ার আগেই বুঝে নিন কী যাচাই করবেন, কী প্রস্তুত রাখবেন, কোথায় যাবেন এবং পরে কী করবেন।',
      trustNote:
        'কোনো লগইন লাগবে না। আধার বা ব্যাঙ্ক নম্বর চাওয়া হয় না। ফোন, কাগজ ও স্থানীয় সহায়কের সাথে ব্যবহারযোগ্য।',
      howItWorksTitle: 'প্রকল্পের কথা শোনা থেকে ফলো-আপ পর্যন্ত ৬টি ধাপ',
      howItWorksSub:
        'শুধু প্রকল্প খোঁজা নয় — সহায়তা পথ দেখায় খোঁজার পরের কঠিন ধাপগুলো।',
      categoriesTitle: 'প্রকল্পের বিভাগ দেখুন',
      privacyTitle: 'গোপনীয়তা, সরলতা ও সরকারি যাচাইয়ের ওপর ভিত্তি করে তৈরি',
      faqTitle: 'সাধারণ জিজ্ঞাস্য',
    },
    fitCheck: {
      title: 'নির্দেশিত প্রকল্প ফিট-চেক',
      subtitle: 'কয়েকটি সাধারণ প্রশ্নের উত্তর দিন। প্রয়োজনে "জানি না" বেছে নিতে পারেন।',
      stepOf: 'প্রশ্ন',
      whyAskedLabel: 'এই প্রশ্নটি কেন জিজ্ঞাসা করা হচ্ছে',
      resultHeading: 'সহায়তা ফলাফল (কখনোই সরকারি অনুমোদন নয়)',
      matchedHeading: 'সামঞ্জস্যপূর্ণ শর্তাবলী',
      uncertainHeading: 'যে শর্তগুলো যাচাই করা প্রয়োজন',
      mismatchHeading: 'সরকারি নিয়মের সাথে ভিন্ন হতে পারে এমন শর্ত',
      unansweredHeading: 'উত্তর দেওয়া বাকি আছে',
      nextActionHeading: 'পরবর্তী করণীয়',
      restartCheck: 'উত্তর পর্যালোচনা বা পরিবর্তন করুন',
    },
    documents: {
      title: 'নথিপত্র প্রস্তুতি ও মিল যাচাই চেকলিস্ট',
      subtitle: 'ফটোকপিতে খরচের আগে নামের বানান, রেশন কার্ড বিভাগ ও আধার–ব্যাঙ্ক সিডিং মিলিয়ে নিন।',
      summaryReady: 'প্রস্তুত',
      summaryNeedsCheck: 'যাচাই প্রয়োজন',
      summaryPending: 'নেই / নিশ্চিত নই',
      statuses: {
        ready: 'প্রস্তুত',
        needs_checking: 'যাচাই প্রয়োজন',
        not_available: 'উপলব্ধ নয়',
        not_applicable: 'প্রযোজ্য নয়',
        unsure: 'আমি নিশ্চিত নই',
      },
    },
    tracker: {
      title: 'আবেদন প্রস্তুতি ও ব্যক্তিগত ফলো-আপ',
      subtitle: 'আবেদনের পর নিজের অগ্রগতি লিখে রাখুন। এটি শুধু আপনার ব্রাউজারে সংরক্ষিত থাকে।',
      localOnlyNotice:
        'শুধুমাত্র ব্যক্তিগত ট্র্যাকার — কোনো লাইভ সরকারি স্ট্যাটাস ডেটাবেসের সাথে যুক্ত নয়।',
      statuses: {
        not_started: 'শুরু হয়নি',
        preparing_documents: 'নথিপত্র প্রস্তুত হচ্ছে',
        ready_to_apply: 'আবেদনের জন্য প্রস্তুত',
        submitted: 'জমা দেওয়া হয়েছে',
        waiting_for_response: 'উত্তরের অপেক্ষায়',
        need_clarification: 'স্পষ্টীকরণ প্রয়োজন',
        need_to_contact_authority: 'দপ্তরে যোগাযোগ প্রয়োজন',
        completed: 'সম্পন্ন',
      },
    },
    helperBar: {
      title: 'কমিউনিটি হেল্পার মোড চালু আছে',
      desc: 'প্রতিবেশী বা বয়স্ক সদস্যদের সাহায্য করার জন্য বড় লেখা ও সহজ ধাপ। সহায়করা সরকারের প্রতিনিধি নন এবং যোগ্যতা নিশ্চিত করতে পারেন না।',
      exit: 'হেল্পার মোড বন্ধ করুন',
    },
  },
  hi: {
    brandName: 'सहायता पथ',
    tagline: 'अनिश्चितता से स्पष्ट अगले कदम तक।',
    nav: {
      home: 'होम',
      dashboard: 'डैशबोर्ड',
      schemes: 'योजनाएं',
      fitCheck: 'फिट-चेक',
      documents: 'दस्तावेज',
      offices: 'कार्यालय',
      tracker: 'फॉलो-अप',
      print: 'प्रिंट चेकलिस्ट',
      assistant: 'सहायक',
      about: 'शोध व डेमो',
    },
    actions: {
      findMyScheme: 'मेरी योजना खोजें',
      continueChecklist: 'मेरी चेकलिस्ट जारी रखें',
      startFitCheck: 'गाइडेड फिट-चेक शुरू करें',
      openChecklist: 'दस्तावेज चेकलिस्ट खोलें',
      printChecklist: '1-पृष्ठ चेकलिस्ट प्रिंट करें',
      askAssistant: 'सहायता असिस्टेंट से पूछें',
      back: 'पीछे',
      next: 'आगे',
      clearFilters: 'फ़िल्टर हटाएं',
      resetDemo: 'सहेजा गया डेमो डेटा रीसेट करें',
      viewOfficialSource: 'आधिकारिक स्रोत',
      copyAnswer: 'कॉपी',
      copied: 'कॉपी हो गया',
      readAloud: 'सुनें',
      stopReading: 'रोकें',
      saveAsAction: 'एक्शन चेकलिस्ट में जोड़ें',
      helperMode: 'किसी की मदद करें',
      simpleMode: 'सरल भाषा',
    },
    labels: {
      demoBadge: 'डेमो डेटा — उदाहरण रिकॉर्ड, लाइव सरकारी जानकारी नहीं',
      liveBadge: 'लाइव API — myScheme कनेक्टेड',
      verifiedOn: 'अंतिम सत्यापन',
      explanatoryTranslation: 'व्याख्यात्मक अनुवाद — आधिकारिक स्रोत से पुष्टि करें',
      stateScheme: 'राज्य योजना',
      centralScheme: 'केंद्र योजना',
      privacyWarning: 'कभी भी आधार नंबर, पूरा बैंक खाता नंबर, OTP, पासवर्ड या आईडी फोटो न डालें।',
      disclaimerShort: 'केवल मार्गदर्शन प्रोटोटाइप — यह सरकारी पोर्टल या स्वीकृति नहीं है।',
      disclaimerFull:
        'सहायता पथ एक स्वतंत्र मार्गदर्शन प्रोटोटाइप है। यह सरकारी पोर्टल नहीं है और आवेदन स्वीकृत या अंतिम पात्रता तय नहीं करता है। जानकारी की पुष्टि संबंधित आधिकारिक विभाग से करें।',
      mayFit: 'संभवतः उपयुक्त (MAY FIT)',
      checkOneMore: 'एक और शर्त जांचें',
      notEnoughInfo: 'पर्याप्त जानकारी नहीं',
      needsLocalConfirmation: 'कार्यालय विवरण की आधिकारिक स्रोत से पुष्टि आवश्यक है।',
    },
    landing: {
      eyebrow: 'स्वतंत्र नागरिक मार्गदर्शन प्रोटोटाइप · कोलकाता, पश्चिम बंगाल',
      headline: 'उस सहायता की ओर आपका अगला कदम जिसके लिए आप पात्र हो सकते हैं।',
      subheadline:
        'अनावश्यक कागजात, खर्च या बार-बार चक्कर लगाने से पहले समझें कि क्या जांचें, क्या तैयार करें, कहाँ जाएं और आगे क्या करें।',
      trustNote:
        'लॉगिन की जरूरत नहीं। आधार या बैंक नंबर नहीं लिए जाते। स्क्रीन, कागज और स्थानीय सहायक के साथ उपयोगी।',
      howItWorksTitle: 'योजना सुनने से फॉलो-अप तक 6 चरण',
      howItWorksSub:
        'सामान्य योजना निर्देशिका से अलग — सहायता पथ खोज के बाद के कठिन कदम आसान बनाता है।',
      categoriesTitle: 'कल्याण श्रेणियां देखें',
      privacyTitle: 'गोपनीयता, सरलता और आधिकारिक सत्यापन के लिए निर्मित',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    },
    fitCheck: {
      title: 'गाइडेड योजना फिट-चेक',
      subtitle: 'कुछ सरल प्रश्नों के उत्तर दें। आप कभी भी "मुझे नहीं पता" चुन सकते हैं।',
      stepOf: 'प्रश्न',
      whyAskedLabel: 'यह प्रश्न क्यों पूछा जा रहा है',
      resultHeading: 'मार्गदर्शन परिणाम (आधिकारिक स्वीकृति नहीं)',
      matchedHeading: 'मेल खाने वाली शर्तें',
      uncertainHeading: 'पुष्टि योग्य शर्तें',
      mismatchHeading: 'आधिकारिक नियम से भिन्न प्रतीत शर्तें',
      unansweredHeading: 'बिना उत्तर वाले प्रश्न',
      nextActionHeading: 'सुझाया गया अगला कदम',
      restartCheck: 'उत्तर देखें या बदलें',
    },
    documents: {
      title: 'दस्तावेज तैयारी व मिलान चेकलिस्ट',
      subtitle: 'फोटोकॉपी खर्च से पहले नाम की वर्तनी, राशन कार्ड श्रेणी और आधार–बैंक सीडिंग जांचें।',
      summaryReady: 'तैयार',
      summaryNeedsCheck: 'जांच आवश्यक',
      summaryPending: 'उपलब्ध नहीं / अनिश्चित',
      statuses: {
        ready: 'तैयार',
        needs_checking: 'जांच आवश्यक',
        not_available: 'उपलब्ध नहीं',
        not_applicable: 'लागू नहीं',
        unsure: 'अनिश्चित',
      },
    },
    tracker: {
      title: 'आवेदन तैयारी व व्यक्तिगत फॉलो-अप',
      subtitle: 'आवेदन के बाद अपनी प्रगति दर्ज करें। यह केवल आपके ब्राउज़र में सहेजा जाता है।',
      localOnlyNotice:
        'केवल व्यक्तिगत ट्रैकर — किसी लाइव सरकारी आवेदन स्थिति डेटाबेस से जुड़ा नहीं है।',
      statuses: {
        not_started: 'शुरू नहीं हुआ',
        preparing_documents: 'दस्तावेज तैयार हो रहे हैं',
        ready_to_apply: 'आवेदन के लिए तैयार',
        submitted: 'जमा किया गया',
        waiting_for_response: 'प्रतीक्षारत',
        need_clarification: 'स्पष्टीकरण आवश्यक',
        need_to_contact_authority: 'विभाग से संपर्क आवश्यक',
        completed: 'पूर्ण',
      },
    },
    helperBar: {
      title: 'कम्युनिटी हेल्पर मोड चालू है',
      desc: 'पड़ोसी या बुजुर्ग की मदद के लिए बड़ा टेक्स्ट और सरल चरण। सहायक सरकार के प्रतिनिधि नहीं हैं और पात्रता की पुष्टि नहीं कर सकते।',
      exit: 'हेल्पर मोड बंद करें',
    },
  },
};
