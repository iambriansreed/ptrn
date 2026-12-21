import { MetaComponentName } from 'src/meta';
import { accordionWc } from 'src/wc/accordion';
import { avatarWc } from 'src/wc/avatar';
import { avatarGroupWc } from 'src/wc/avatar-group';
import { badgeWc } from 'src/wc/badge';
import { badgeDotWc } from 'src/wc/badge-dot';
import { bannerAlertWc } from 'src/wc/banner-alert';
import { bannerOfficialWc } from 'src/wc/banner-official';
import { bottomNavigationWc } from 'src/wc/bottom-navigation';
import { breadcrumbWc } from 'src/wc/breadcrumb';
import { buttonWc } from 'src/wc/button';
import { buttonGroupWc } from 'src/wc/button-group';
import { calendarWc } from 'src/wc/calendar';
import { cardWc } from 'src/wc/card';
import { cardSummaryWc } from 'src/wc/card-summary';
import { carouselWc } from 'src/wc/carousel';
import { characterCountWc } from 'src/wc/character-count';
import { checkboxWc } from 'src/wc/checkbox';
import { checkboxGroupWc } from 'src/wc/checkbox-group';
import { checkboxGroupFieldWc } from 'src/wc/checkbox-group-field';
import { checkboxOptionWc } from 'src/wc/checkbox-option';
import { chipWc } from 'src/wc/chip';
import { chipGroupWc } from 'src/wc/chip-group';
import { comboBoxWc } from 'src/wc/combo-box';
import { dateMemorableWc } from 'src/wc/date-memorable';
import { datePickerWc } from 'src/wc/date-picker';
import { datePickerRangeWc } from 'src/wc/date-picker-range';
import { dialogWc } from 'src/wc/dialog';
import { dividerWc } from 'src/wc/divider';
import { emptyStateWc } from 'src/wc/empty-state';
import { fabWc } from 'src/wc/fab';
import { fieldWc } from 'src/wc/field';
import {
    dateMemorableFieldWc,
    datePickerFieldWc,
    inputFieldWc,
    inputNumberFieldWc,
    inputPhoneFieldWc,
    otpInputFieldWc,
    passwordFieldWc,
    selectFieldWc,
    textareaFieldWc,
    timePickerFieldWc,
} from 'src/wc/field-wrappers';
import { fileUploadWc } from 'src/wc/file-upload';
import { fileUploadItemWc } from 'src/wc/file-upload-item';
import { footerWc } from 'src/wc/footer';
import { formWc } from 'src/wc/form';
import { identifierWc } from 'src/wc/identifier';
import { inlineAlertWc } from 'src/wc/inline-alert';
import { inputWc } from 'src/wc/input';
import { inputMaskWc } from 'src/wc/input-mask';
import { inputNumberWc } from 'src/wc/input-number';
import { inputPhoneWc } from 'src/wc/input-phone';
import { linkWc } from 'src/wc/link';
import { listWc } from 'src/wc/list';
import { listCollectionWc } from 'src/wc/list-collection';
import { listItemWc } from 'src/wc/list-item';
import { menuWc } from 'src/wc/menu';
import { menuButtonWc } from 'src/wc/menu-button';
import { menuLanguageWc } from 'src/wc/menu-language';
import { modalWc } from 'src/wc/modal';
import { webComponents as webComponentNames } from 'src/wc/names';
import { navigationInPageWc } from 'src/wc/navigation-in-page';
import { navigationSideWc } from 'src/wc/navigation-side';
import { navigationTopWc } from 'src/wc/navigation-top';
import { otpInputWc } from 'src/wc/otp-input';
import { pageControlWc } from 'src/wc/page-control';
import { paginationWc } from 'src/wc/pagination';
import { passwordWc } from 'src/wc/password';
import { popoverWc } from 'src/wc/popover';
import { processListWc } from 'src/wc/process-list';
import { progressBarWc } from 'src/wc/progress-bar';
import { progressCircleWc } from 'src/wc/progress-circle';
import { progressionStepperWc } from 'src/wc/progression-stepper';
import { proseWc } from 'src/wc/prose';
import { radioGroupWc } from 'src/wc/radio-group';
import { radioGroupFieldWc } from 'src/wc/radio-group-field';
import { ratingWc } from 'src/wc/rating';
import { searchWc } from 'src/wc/search';
import { segmentedControlWc } from 'src/wc/segmented-control';
import { selectWc } from 'src/wc/select';
import { siteAlertWc } from 'src/wc/site-alert';
import { skeletonWc } from 'src/wc/skeleton';
import { skeletonTextWc } from 'src/wc/skeleton-text';
import { sliderWc } from 'src/wc/slider';
import { snackbarWc } from 'src/wc/snackbar';
import { stepIndicatorWc } from 'src/wc/step-indicator';
import { switchWc } from 'src/wc/switch';
import { switchOptionWc } from 'src/wc/switch-option';
import { tabGroupWc } from 'src/wc/tab-group';
import { tableWc } from 'src/wc/table';
import { tagWc } from 'src/wc/tag';
import { textareaWc } from 'src/wc/textarea';
import { timePickerWc } from 'src/wc/time-picker';
import { tooltipWc } from 'src/wc/tooltip';
import { txtWc } from 'src/wc/txt';
import { WebComponentDemo } from 'src/wc/types';
import { validationChecklistWc } from 'src/wc/validation-checklist';

/**
 * The components that have a Web Component version. Adding an entry here enables the Web Component tab on that
 * component's page; components without one show the tab disabled.
 */
export const webComponents: Partial<Record<MetaComponentName, WebComponentDemo>> = {
    Accordion: accordionWc,
    Avatar: avatarWc,
    AvatarGroup: avatarGroupWc,
    Badge: badgeWc,
    BadgeDot: badgeDotWc,
    BannerAlert: bannerAlertWc,
    BannerOfficial: bannerOfficialWc,
    BottomNavigation: bottomNavigationWc,
    Breadcrumb: breadcrumbWc,
    Button: buttonWc,
    ButtonGroup: buttonGroupWc,
    Calendar: calendarWc,
    Card: cardWc,
    CardSummary: cardSummaryWc,
    Carousel: carouselWc,
    CharacterCount: characterCountWc,
    Checkbox: checkboxWc,
    CheckboxGroup: checkboxGroupWc,
    CheckboxGroupField: checkboxGroupFieldWc,
    CheckboxOption: checkboxOptionWc,
    Chip: chipWc,
    ChipGroup: chipGroupWc,
    ComboBox: comboBoxWc,
    DateMemorable: dateMemorableWc,
    DateMemorableField: dateMemorableFieldWc,
    DatePicker: datePickerWc,
    DatePickerField: datePickerFieldWc,
    DatePickerRange: datePickerRangeWc,
    Dialog: dialogWc,
    Divider: dividerWc,
    EmptyState: emptyStateWc,
    Fab: fabWc,
    Field: fieldWc,
    FileUpload: fileUploadWc,
    FileUploadItem: fileUploadItemWc,
    Footer: footerWc,
    Form: formWc,
    Identifier: identifierWc,
    InlineAlert: inlineAlertWc,
    Input: inputWc,
    InputField: inputFieldWc,
    InputMask: inputMaskWc,
    InputNumber: inputNumberWc,
    InputNumberField: inputNumberFieldWc,
    InputPhone: inputPhoneWc,
    InputPhoneField: inputPhoneFieldWc,
    Link: linkWc,
    List: listWc,
    ListCollection: listCollectionWc,
    ListItem: listItemWc,
    Menu: menuWc,
    MenuButton: menuButtonWc,
    MenuLanguage: menuLanguageWc,
    Modal: modalWc,
    NavigationInPage: navigationInPageWc,
    NavigationSide: navigationSideWc,
    NavigationTop: navigationTopWc,
    OTPInput: otpInputWc,
    OTPInputField: otpInputFieldWc,
    PageControl: pageControlWc,
    Pagination: paginationWc,
    Password: passwordWc,
    PasswordField: passwordFieldWc,
    Popover: popoverWc,
    ProcessList: processListWc,
    ProgressBar: progressBarWc,
    ProgressCircle: progressCircleWc,
    ProgressionStepper: progressionStepperWc,
    Prose: proseWc,
    RadioGroup: radioGroupWc,
    RadioGroupField: radioGroupFieldWc,
    Rating: ratingWc,
    Search: searchWc,
    SegmentedControl: segmentedControlWc,
    Select: selectWc,
    SelectField: selectFieldWc,
    SiteAlert: siteAlertWc,
    Skeleton: skeletonWc,
    SkeletonText: skeletonTextWc,
    Slider: sliderWc,
    Snackbar: snackbarWc,
    StepIndicator: stepIndicatorWc,
    Switch: switchWc,
    SwitchOption: switchOptionWc,
    TabGroup: tabGroupWc,
    Table: tableWc,
    Tag: tagWc,
    Textarea: textareaWc,
    TextareaField: textareaFieldWc,
    TimePicker: timePickerWc,
    TimePickerField: timePickerFieldWc,
    Tooltip: tooltipWc,
    Txt: txtWc,
    ValidationChecklist: validationChecklistWc,
};

const listed = [...webComponentNames].sort().join(',');
const registered = Object.keys(webComponents).sort().join(',');
if (listed !== registered) {
    throw new Error(
        `src/wc/names.ts lists [${listed}] but src/wc/index.ts registers [${registered}]; keep them in step.`,
    );
}
