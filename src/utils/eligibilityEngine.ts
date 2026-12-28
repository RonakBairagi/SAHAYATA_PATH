import { FitEvaluationResult, LocalizedText, SchemeRecord } from '../types/scheme.js';

const STANDARD_DISCLAIMER: LocalizedText = {
  en: 'Sahayata Path is an independent guidance prototype. It is not a government portal and does not approve applications or determine final eligibility. Information must be confirmed through the relevant official authority.',
  bn: 'সহায়তা পথ একটি স্বাধীন সহায়তা প্রোটোটাইপ। এটি কোনো সরকারি পোর্টাল নয় এবং আবেদন অনুমোদন বা চূড়ান্ত যোগ্যতা নির্ধারণ করে না। সব তথ্য সংশ্লিষ্ট সরকারি দপ্তরে যাচাই করতে হবে।',
  hi: 'सहायता पथ एक स्वतंत्र मार्गदर्शन प्रोटोटाइप है। यह सरकारी पोर्टल नहीं है और आवेदन स्वीकृत या अंतिम पात्रता तय नहीं करता है। जानकारी की पुष्टि संबंधित आधिकारिक विभाग से करें।',
};

/**
 * Pure, deterministic scheme fit-check engine.
 * IMPORTANT: Never uses Gemini / AI to decide fit rules.
 * Output labels are strictly restricted to:
 *   - MAY_FIT
 *   - CHECK_ONE_MORE_CONDITION
 *   - NOT_ENOUGH_INFORMATION
 */
export function evaluateSchemeFit(
  scheme: SchemeRecord,
  answers: Record<string, string>
): FitEvaluationResult {
  const matchedConditions: FitEvaluationResult['matchedConditions'] = [];
  const uncertainConditions: FitEvaluationResult['uncertainConditions'] = [];
  const mismatchConditions: FitEvaluationResult['mismatchConditions'] = [];
  const unansweredRequired: FitEvaluationResult['unansweredRequired'] = [];

  for (const question of scheme.fitQuestions) {
    // Respect conditional question display logic
    if (question.showIf) {
      const parentVal = answers[question.showIf.questionId];
      if (!parentVal || !question.showIf.equals.includes(parentVal)) {
        continue;
      }
    }

    const answerValue = answers[question.id];
    if (!answerValue) {
      if (question.required) {
        unansweredRequired.push({
          questionId: question.id,
          label: question.conditionLabel,
        });
      }
      continue;
    }

    const selectedOption = question.options.find((opt) => opt.value === answerValue);
    if (!selectedOption) {
      if (question.required) {
        unansweredRequired.push({
          questionId: question.id,
          label: question.conditionLabel,
        });
      }
      continue;
    }

    if (selectedOption.intent === 'match') {
      matchedConditions.push({
        questionId: question.id,
        label: question.conditionLabel,
        selectedLabel: selectedOption.label,
      });
    } else if (selectedOption.intent === 'mismatch') {
      mismatchConditions.push({
        questionId: question.id,
        label: question.conditionLabel,
        reason: selectedOption.guidanceNote ?? question.explanation,
        confirmAt: question.confirmAt,
      });
    } else {
      // 'uncertain' or 'prefer_not'
      uncertainConditions.push({
        questionId: question.id,
        label: question.conditionLabel,
        reason:
          selectedOption.intent === 'prefer_not'
            ? {
                en: 'You chose not to answer this question; please confirm it yourself using the official source.',
                bn: 'আপনি এই প্রশ্নের উত্তর দেননি; সরকারি সূত্র দেখে নিজেই নিশ্চিত করুন।',
                hi: 'आपने यह उत्तर नहीं दिया; कृपया आधिकारिक स्रोत से स्वयं पुष्टि करें।',
              }
            : selectedOption.guidanceNote ?? question.explanation,
        confirmAt: question.confirmAt,
      });
    }
  }

  // Determine strict 3-label guidance outcome
  let label: FitEvaluationResult['label'];
  let summary: LocalizedText;
  let nextAction: LocalizedText;

  if (unansweredRequired.length > 0 || (matchedConditions.length === 0 && mismatchConditions.length === 0)) {
    label = 'NOT_ENOUGH_INFORMATION';
    summary = {
      en: 'Not enough information yet to assess whether this scheme may fit. Please answer the remaining required questions or confirm directly with the official source.',
      bn: 'এই প্রকল্পটি আপনার জন্য প্রযোজ্য হতে পারে কি না তা বোঝার মতো পর্যাপ্ত তথ্য এখনও নেই। বাকি প্রশ্নগুলোর উত্তর দিন বা সরকারি সূত্রে যাচাই করুন।',
      hi: 'अभी यह बताने के लिए पर्याप्त जानकारी नहीं है कि योजना आपके अनुकूल हो सकती है या नहीं। शेष प्रश्न भरें या आधिकारिक स्रोत से पुष्टि करें।',
    };
    nextAction = {
      en: 'Complete the remaining checks or review the official rules link before spending on photocopies or visits.',
      bn: 'ফটোকপি বা যাতায়াতে খরচের আগে বাকি শর্তগুলো বা সরকারি নিয়মের লিঙ্ক দেখুন।',
      hi: 'फोटोकॉपी या आने-जाने के खर्च से पहले शेष शर्तें या आधिकारिक नियम लिंक देखें।',
    };
  } else if (mismatchConditions.length > 0 || uncertainConditions.length > 0) {
    label = 'CHECK_ONE_MORE_CONDITION';
    summary =
      mismatchConditions.length > 0
        ? {
            en: 'One or more answers appear different from the listed official condition(s). Please confirm officially before paying for paperwork or assuming eligibility.',
            bn: 'এক বা একাধিক উত্তর তালিকাভুক্ত সরকারি শর্তের সাথে মিলছে না। কাগজপত্রে খরচের আগে সরকারি দপ্তরে যাচাই করে নিন।',
            hi: 'एक या अधिक उत्तर सूचीबद्ध आधिकारिक शर्तों से भिन्न प्रतीत होते हैं। कागजात खर्च से पहले आधिकारिक रूप से पुष्टि करें।',
          }
        : {
            en: 'Based on your answers, this scheme needs one or more conditions confirmed before you proceed.',
            bn: 'আপনার উত্তরের ভিত্তিতে এগোনোর আগে আরও এক বা একাধিক শর্ত যাচাই করা প্রয়োজন।',
            hi: 'आपके उत्तरों के अनुसार आगे बढ़ने से पहले एक या अधिक शर्तों की पुष्टि आवश्यक है।',
          };
    nextAction = {
      en: 'Check the highlighted condition(s) at the official portal or listed office, and ask the suggested questions before applying.',
      bn: 'চিহ্নিত শর্তগুলো সরকারি পোর্টাল বা অফিসে যাচাই করুন এবং আবেদনের আগে প্রস্তাবিত প্রশ্নগুলো জিজ্ঞাসা করুন।',
      hi: 'चिह्नित शर्तों की जांच आधिकारिक पोर्टल या कार्यालय में करें और आवेदन से पहले सुझाए गए प्रश्न पूछें।',
    };
  } else {
    label = 'MAY_FIT';
    summary = {
      en: 'Your answers appear consistent with the basic listed conditions. This is guidance only — not approval or guaranteed eligibility.',
      bn: 'আপনার উত্তরগুলো তালিকাভুক্ত প্রাথমিক শর্তের সাথে সামঞ্জস্যপূর্ণ মনে হচ্ছে। এটি শুধুমাত্র সহায়তা — অনুমোদন বা নিশ্চিত যোগ্যতা নয়।',
      hi: 'आपके उत्तर सूचीबद्ध बुनियादी शर्तों के अनुरूप प्रतीत होते हैं। यह केवल मार्गदर्शन है — स्वीकृति या गारंटी नहीं।',
    };
    nextAction = {
      en: 'Proceed to the Document Checklist to verify name spellings, categories, and bank links before visiting the official channel.',
      bn: 'সরকারি দপ্তরে যাওয়ার আগে ডকুমেন্ট চেকলিস্টে নামের বানান, বিভাগ ও ব্যাঙ্ক লিঙ্ক মিলিয়ে নিন।',
      hi: 'आधिकारिक केंद्र जाने से पहले दस्तावेज चेकलिस्ट में नाम की वर्तनी, श्रेणी और बैंक लिंक जांच लें।',
    };
  }

  return {
    schemeId: scheme.id,
    label,
    matchedConditions,
    uncertainConditions,
    mismatchConditions,
    unansweredRequired,
    summary,
    nextAction,
    source: scheme.officialSource,
    disclaimer: STANDARD_DISCLAIMER,
  };
}
