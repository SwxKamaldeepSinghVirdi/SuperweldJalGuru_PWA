from typing import Any, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")


class BilingualText(CamelModel):
    en: str = ""
    hi: str = ""


class PlantReadings(CamelModel):
    doMgL: Optional[float] = None
    ph: Optional[float] = None
    ammoniaMgL: Optional[float] = None
    codMgL: Optional[float] = None
    bodMgL: Optional[float] = None
    mlssMgL: Optional[float] = None
    sv30MlL: Optional[float] = None
    flowKLD: Optional[float] = None


class PhotoInput(CamelModel):
    name: str
    mimeType: str
    dataUrl: str
    category: Optional[Literal["effluent", "aeration", "foam", "site"]] = None


class GuidedAnswerValue(CamelModel):
    optionId: str
    customText: Optional[str] = None


class DiagnosisInput(CamelModel):
    language: Literal["en", "hi"] = "en"
    preferredLanguage: Optional[str] = None
    plantType: Literal["domestic_stp", "commercial_stp", "industrial_etp", "grey_water"] = "commercial_stp"
    industrySector: Optional[str] = None
    tankVolumeKL: float
    descriptionText: str = ""
    voiceTranscript: Optional[str] = None
    selectedSymptomIds: list[str] = Field(default_factory=list)
    guidedAnswers: Optional[dict[str, GuidedAnswerValue]] = None
    readings: PlantReadings = Field(default_factory=PlantReadings)
    photos: Optional[list[PhotoInput]] = None
    captchaToken: Optional[str] = None


class ChatRequest(CamelModel):
    message: str
    report: dict[str, Any]
    language: Literal["en", "hi"] = "en"
    history: list[dict[str, str]] = Field(default_factory=list)


class TranscribeRequest(CamelModel):
    audioDataUrl: str
    language: Literal["en", "hi"] = "en"
    preferredLanguage: Optional[str] = None


class TranslateRequest(CamelModel):
    text: str
    targetLanguage: str


class TtsRequest(CamelModel):
    text: str
    language: Literal["en", "hi"] = "en"


class OtpRequest(CamelModel):
    mode: Optional[Literal["signup", "login"]] = "signup"
    phone: str = ""
    name: Optional[str] = None
    company: Optional[str] = None
    city: Optional[str] = None
    consentGiven: Optional[bool] = False
    captchaToken: Optional[str] = None


class OtpVerifyRequest(OtpRequest):
    otp: str = ""


class LeadSubmissionRequest(CamelModel):
    name: Optional[str] = ""
    company: Optional[str] = ""
    phone: Optional[str] = ""
    email: Optional[str] = ""
    city: Optional[str] = ""
    consentGiven: bool = False
    plantType: Optional[Literal["domestic_stp", "commercial_stp", "industrial_etp", "grey_water"]] = "domestic_stp"
    tankVolumeKL: Optional[float] = 100
    descriptionText: Optional[str] = ""
    voiceTranscript: Optional[str] = None
    selectedSymptomIds: list[str] = Field(default_factory=list)
    readings: dict[str, Any] = Field(default_factory=dict)
    photos: Optional[list[PhotoInput]] = None
    report: dict[str, Any]
    sessionId: Optional[str] = None
    captchaToken: Optional[str] = None


class PrivacyDeleteRequest(CamelModel):
    email: str = ""
    phone: str = ""
    captchaToken: Optional[str] = None


class AdminPasscodeRequest(CamelModel):
    passcode: str = ""


class LeadStatusUpdateRequest(CamelModel):
    status: Literal["new", "replied", "follow_up", "closed", "contacted", "quotation", "won", "lost"]


class LeadTagUpdateRequest(CamelModel):
    problemCategory: Optional[Literal["settling", "foam", "odour", "high_cod", "other"]] = None


class TroubleshootingCaseStudyItem(CamelModel):
    id: str
    plantType: str
    problem: str
    whatWeFound: str
    result: str
    beforePhotoUrl: Optional[str] = None
    afterPhotoUrl: Optional[str] = None


class TroubleshootingChartUpsertRequest(CamelModel):
    title: str
    explanation: str
    caseStudies: list[TroubleshootingCaseStudyItem] = Field(default_factory=list)
    videoUrl: Optional[str] = None
    isDefault: bool = False


class AdminSettingsUpdateRequest(CamelModel):
    notifyTeamEmail: str = ""


class ChatbotPlantContext(CamelModel):
    plantType: Optional[Literal["domestic_stp", "commercial_stp", "industrial_etp", "grey_water"]] = None
    industrySector: Optional[str] = None
    tankVolumeKL: Optional[float] = None
    processType: Optional[str] = None
    selectedSymptomIds: list[str] = Field(default_factory=list)
    guidedAnswers: dict[str, GuidedAnswerValue] = Field(default_factory=dict)
    readings: PlantReadings = Field(default_factory=PlantReadings)


class ChatbotMessageRequest(CamelModel):
    message: str = ""
    language: Literal["en", "hi"] = "en"
    preferredLanguage: Optional[str] = None
    sessionId: Optional[str] = None
    generateDiagnosis: bool = False
    isPredefinedFlow: bool = False
    context: ChatbotPlantContext = Field(default_factory=ChatbotPlantContext)
    history: list[dict[str, str]] = Field(default_factory=list)
    photos: Optional[list[PhotoInput]] = None
    captchaToken: Optional[str] = None
    captchaSessionToken: Optional[str] = None


class CloudinarySignRequest(CamelModel):
    resourceType: Literal["image", "video", "raw"] = "image"


class MediaFileRef(CamelModel):
    publicId: str
    secureUrl: str
    resourceType: Literal["image", "video", "raw"] = "image"
    mediaKind: Literal["photo", "video", "audio", "document"] = "photo"
    format: Optional[str] = ""
    bytes: int = 0
    originalName: Optional[str] = ""


class QueryLeadCreateRequest(CamelModel):
    phone: str = ""
    email: Optional[str] = ""
    plantType: Literal["stp", "etp", "not_sure"] = "not_sure"
    problemCategory: Optional[Literal["settling", "foam", "odour", "high_cod", "other"]] = None
    descriptionText: str = ""
    mediaFiles: list[MediaFileRef] = Field(default_factory=list)
    consentGiven: bool = False
    captchaToken: Optional[str] = None


class QueryLeadExtrasRequest(CamelModel):
    name: Optional[str] = None
    email: Optional[str] = None
    plantSize: Optional[str] = None
    location: Optional[str] = None
    industry: Optional[str] = None


class ExpertMessageRequest(CamelModel):
    message: str = ""
    mediaFiles: list[MediaFileRef] = Field(default_factory=list)


class LeadAudioTranscribeRequest(CamelModel):
    publicId: str
