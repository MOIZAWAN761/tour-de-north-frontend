// src/components/common/Form.jsx
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { countries } from "@/features/auth/config/countries.constants";

export default function CommonForm({
  formControls,
  schema,
  onSubmit,
  buttonText = "Submit",
  defaultValues = {},
  enablePhoneCountrySync = false,
  bottomSlot = null,
  isSubmitDisabled = false,
  isLoading = false,
  loadingText = "Please wait...",
}) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const [visiblePasswords, setVisiblePasswords] = useState({});
  const togglePassword = (name) =>
    setVisiblePasswords((p) => ({ ...p, [name]: !p[name] }));

  const selectedCountry = watch("country");
  const selectedCountryData = countries.find((c) => c.id === selectedCountry);

  function renderField(controlItem) {
    const errorMessage = errors?.[controlItem.name]?.message;
    const isPasswordType = controlItem.type === "password";
    const isVisible = visiblePasswords[controlItem.name];
    const Icon = controlItem.icon || null;

    if (controlItem.componentType === "input") {
      return (
        <div>
          <div className="relative">
            {Icon && (
              <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            )}
            <Input
              id={controlItem.name}
              type={
                isPasswordType && isVisible
                  ? "text"
                  : controlItem.type || "text"
              }
              placeholder={controlItem.placeholder || ""}
              className={[
                "bg-card border-[var(--border)] text-theme placeholder:text-muted",
                "focus:border-[var(--primary)] transition-colors",
                Icon ? "pl-9" : "",
                isPasswordType ? "pr-10" : "",
              ].join(" ")}
              {...register(controlItem.name)}
            />
            {isPasswordType && (
              <button
                type="button"
                onClick={() => togglePassword(controlItem.name)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-theme transition-colors"
              >
                {isVisible ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
          {/* Always render error space to prevent layout shift */}
          <div className="min-h-[20px] mt-1">
            {errorMessage && (
              <p className="text-red-500 text-xs leading-tight">
                {errorMessage}
              </p>
            )}
          </div>
        </div>
      );
    }

    if (controlItem.componentType === "textarea") {
      return (
        <div>
          <Textarea
            id={controlItem.name}
            placeholder={controlItem.placeholder || ""}
            className="bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
            {...register(controlItem.name)}
          />
          <div className="min-h-[20px] mt-1">
            {errorMessage && (
              <p className="text-red-500 text-xs leading-tight">
                {errorMessage}
              </p>
            )}
          </div>
        </div>
      );
    }

    if (controlItem.componentType === "select") {
      return (
        <div>
          <Controller
            control={control}
            name={controlItem.name}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full bg-card border-[var(--border)] text-theme text-sm">
                  <SelectValue
                    placeholder={controlItem.placeholder || controlItem.label}
                  >
                    {controlItem.showFlagPreview && field.value
                      ? (() => {
                          const sel = controlItem.options?.find(
                            (o) => o.id === field.value,
                          );
                          return sel ? (
                            <span className="flex items-center gap-1.5">
                              <span>{sel.flag}</span>
                              <span className="text-muted text-xs">
                                {sel.code}
                              </span>
                            </span>
                          ) : null;
                        })()
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  sideOffset={4}
                  className="z-[9999] max-h-60 bg-[var(--bg)] border border-[var(--border)] shadow-xl"
                >
                  {controlItem.options?.map((option) => (
                    <SelectItem
                      key={option.id}
                      value={option.id}
                      className="text-theme focus:bg-[var(--primary)] focus:text-white cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        {option.flag && <span>{option.flag}</span>}
                        <span className="text-sm">{option.label}</span>
                        {option.code && (
                          <span className="text-muted text-xs ml-1">
                            {option.code}
                          </span>
                        )}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <div className="min-h-[20px] mt-1">
            {errorMessage && (
              <p className="text-red-500 text-xs leading-tight">
                {errorMessage}
              </p>
            )}
          </div>
        </div>
      );
    }

    return null;
  }

  const countryField = formControls.filter((f) => f.name === "country");
  const phoneField = formControls.filter((f) => f.name === "phone");
  const hasPhoneRow = countryField.length > 0 || phoneField.length > 0;
  const otherFields = formControls.filter(
    (f) => f.name !== "country" && f.name !== "phone",
  );
  const busy = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Country + Phone row */}
      {hasPhoneRow && (
        <div className="grid grid-cols-12 gap-3">
          {/* Country selector */}
          {countryField.length > 0 && (
            <div className="col-span-4 space-y-1.5">
              <Label className="text-theme text-sm font-medium">
                {countryField[0].label}
              </Label>
              {renderField(countryField[0])}
            </div>
          )}

          {/* Phone — user types LOCAL digits only */}
          {phoneField.length > 0 && (
            <div
              className={
                countryField.length > 0
                  ? "col-span-8 space-y-1.5"
                  : "col-span-12 space-y-1.5"
              }
            >
              <div className="flex items-center justify-between">
                <Label className="text-theme text-sm font-medium">
                  {phoneField[0].label}
                </Label>
                {/* Country code badge shown as hint */}
                {enablePhoneCountrySync && selectedCountryData && (
                  <span className="text-xs font-mono font-semibold text-[var(--primary)]">
                    {selectedCountryData.code}
                  </span>
                )}
              </div>

              {/* Input: digits only, NO country code prefix inside */}
              <div className="relative">
                {phoneField[0].icon &&
                  (() => {
                    const PhoneIcon = phoneField[0].icon;
                    return (
                      <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                    );
                  })()}
                <Input
                  id="phone"
                  type="text"
                  inputMode="numeric"
                  placeholder={
                    enablePhoneCountrySync && selectedCountryData
                      ? `${selectedCountryData.phoneLength} digit local number`
                      : phoneField[0].placeholder || "Phone number"
                  }
                  className={[
                    "bg-card border-[var(--border)] text-theme placeholder:text-muted",
                    "focus:border-[var(--primary)] transition-colors",
                    phoneField[0].icon ? "pl-9" : "",
                  ].join(" ")}
                  {...register("phone")}
                />
              </div>

              <div className="min-h-[20px] mt-1">
                {errors.phone && (
                  <p className="text-red-500 text-xs leading-tight">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* Helper hint below phone input */}
              {enablePhoneCountrySync && selectedCountryData && (
                <p className="text-xs text-muted">
                  Local digits only, no country code &middot;{" "}
                  <span className="font-mono">
                    {"3".padEnd(selectedCountryData.phoneLength, "X")}
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* All other fields */}
      {otherFields.map((controlItem) => (
        <div className="space-y-1.5" key={controlItem.name}>
          {controlItem.label && (
            <div className="flex items-center justify-between">
              <Label
                htmlFor={controlItem.name}
                className="text-theme text-sm font-medium"
              >
                {controlItem.label}
              </Label>
              {controlItem.labelRight && <span>{controlItem.labelRight}</span>}
            </div>
          )}
          {renderField(controlItem)}
        </div>
      ))}

      {/* bottomSlot — OTP, banners, etc. — above submit button */}
      {bottomSlot && <div className="pt-1">{bottomSlot}</div>}

      {/* Submit button */}
      <div className="pt-1">
        <Button
          type="submit"
          className="w-full font-heading font-semibold tracking-wide py-2.5 transition-all duration-200"
          style={{ background: "var(--primary)" }}
          disabled={!isValid || busy || isSubmitDisabled}
        >
          {busy ? (
            <span className="flex items-center justify-center gap-2">
              <LoadingSpinner />
              {loadingText}
            </span>
          ) : (
            buttonText
          )}
        </Button>
      </div>
    </form>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin w-4 h-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

// // src/components/common/Form.jsx
// import { useState } from "react";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
// import { Button } from "@/components/ui/button";
// import { Eye, EyeOff } from "lucide-react";
// import { useForm, Controller } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { countries } from "@/features/auth/config/countries.constants";

// export default function CommonForm({
//   formControls,
//   schema,
//   onSubmit,
//   buttonText = "Submit",
//   defaultValues = {},
//   enablePhoneCountrySync = false,
//   bottomSlot = null,
//   isSubmitDisabled = false,
//   isLoading = false,
//   loadingText = "Please wait...",
// }) {
//   const {
//     register,
//     handleSubmit,
//     control,
//     watch,
//     formState: { errors, isValid, isSubmitting },
//   } = useForm({
//     resolver: zodResolver(schema),
//     mode: "onChange",
//     defaultValues,
//   });

//   const [visiblePasswords, setVisiblePasswords] = useState({});
//   const togglePassword = (name) =>
//     setVisiblePasswords((p) => ({ ...p, [name]: !p[name] }));

//   const selectedCountry = watch("country");
//   const selectedCountryData = countries.find((c) => c.id === selectedCountry);

//   function renderField(controlItem) {
//     const errorMessage = errors?.[controlItem.name]?.message;
//     const isPasswordType = controlItem.type === "password";
//     const isVisible = visiblePasswords[controlItem.name];
//     const Icon = controlItem.icon || null;

//     if (controlItem.componentType === "input") {
//       return (
//         <div>
//           <div className="relative">
//             {Icon && (
//               <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
//             )}
//             <Input
//               id={controlItem.name}
//               type={
//                 isPasswordType && isVisible
//                   ? "text"
//                   : controlItem.type || "text"
//               }
//               placeholder={controlItem.placeholder || ""}
//               className={[
//                 "bg-card border-[var(--border)] text-theme placeholder:text-muted",
//                 "focus:border-[var(--primary)] transition-colors",
//                 Icon ? "pl-9" : "",
//                 isPasswordType ? "pr-10" : "",
//               ].join(" ")}
//               {...register(controlItem.name)}
//             />
//             {isPasswordType && (
//               <button
//                 type="button"
//                 onClick={() => togglePassword(controlItem.name)}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-theme transition-colors"
//               >
//                 {isVisible ? (
//                   <EyeOff className="w-4 h-4" />
//                 ) : (
//                   <Eye className="w-4 h-4" />
//                 )}
//               </button>
//             )}
//           </div>
//           {errorMessage && (
//             <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
//           )}
//         </div>
//       );
//     }

//     if (controlItem.componentType === "textarea") {
//       return (
//         <div>
//           <Textarea
//             id={controlItem.name}
//             placeholder={controlItem.placeholder || ""}
//             className="bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
//             {...register(controlItem.name)}
//           />
//           {errorMessage && (
//             <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
//           )}
//         </div>
//       );
//     }

//     if (controlItem.componentType === "select") {
//       return (
//         <div>
//           <Controller
//             control={control}
//             name={controlItem.name}
//             render={({ field }) => (
//               <Select value={field.value} onValueChange={field.onChange}>
//                 <SelectTrigger className="w-full bg-card border-[var(--border)] text-theme text-sm">
//                   <SelectValue
//                     placeholder={controlItem.placeholder || controlItem.label}
//                   >
//                     {controlItem.showFlagPreview && field.value
//                       ? (() => {
//                           const sel = controlItem.options?.find(
//                             (o) => o.id === field.value,
//                           );
//                           return sel ? (
//                             <span className="flex items-center gap-1.5">
//                               <span>{sel.flag}</span>
//                               <span className="text-muted text-xs">
//                                 {sel.code}
//                               </span>
//                             </span>
//                           ) : null;
//                         })()
//                       : null}
//                   </SelectValue>
//                 </SelectTrigger>
//                 <SelectContent
//                   position="popper"
//                   sideOffset={4}
//                   className="z-[9999] max-h-60 bg-[var(--bg)] border border-[var(--border)] shadow-xl"
//                 >
//                   {controlItem.options?.map((option) => (
//                     <SelectItem
//                       key={option.id}
//                       value={option.id}
//                       className="text-theme focus:bg-[var(--primary)] focus:text-white cursor-pointer"
//                     >
//                       <span className="flex items-center gap-2">
//                         {option.flag && <span>{option.flag}</span>}
//                         <span className="text-sm">{option.label}</span>
//                         {option.code && (
//                           <span className="text-muted text-xs ml-1">
//                             {option.code}
//                           </span>
//                         )}
//                       </span>
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//           {errorMessage && (
//             <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
//           )}
//         </div>
//       );
//     }

//     return null;
//   }

//   const countryField = formControls.filter((f) => f.name === "country");
//   const phoneField = formControls.filter((f) => f.name === "phone");
//   const hasPhoneRow = countryField.length > 0 || phoneField.length > 0;
//   const otherFields = formControls.filter(
//     (f) => f.name !== "country" && f.name !== "phone",
//   );
//   const busy = isLoading || isSubmitting;

//   return (
//     <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//       {/* Country + Phone row */}
//       {hasPhoneRow && (
//         <div className="grid grid-cols-12 gap-3">
//           {/* Country selector */}
//           {countryField.length > 0 && (
//             <div className="col-span-4 space-y-1.5">
//               <Label className="text-theme text-sm font-medium">
//                 {countryField[0].label}
//               </Label>
//               {renderField(countryField[0])}
//             </div>
//           )}

//           {/* Phone — user types LOCAL digits only */}
//           {phoneField.length > 0 && (
//             <div
//               className={
//                 countryField.length > 0
//                   ? "col-span-8 space-y-1.5"
//                   : "col-span-12 space-y-1.5"
//               }
//             >
//               <div className="flex items-center justify-between">
//                 <Label className="text-theme text-sm font-medium">
//                   {phoneField[0].label}
//                 </Label>
//                 {/* Country code badge shown as hint */}
//                 {enablePhoneCountrySync && selectedCountryData && (
//                   <span className="text-xs font-mono font-semibold text-[var(--primary)]">
//                     {selectedCountryData.code}
//                   </span>
//                 )}
//               </div>

//               {/* Input: digits only, NO country code prefix inside */}
//               <div className="relative">
//                 {phoneField[0].icon &&
//                   (() => {
//                     const PhoneIcon = phoneField[0].icon;
//                     return (
//                       <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
//                     );
//                   })()}
//                 <Input
//                   id="phone"
//                   type="text"
//                   inputMode="numeric"
//                   placeholder={
//                     enablePhoneCountrySync && selectedCountryData
//                       ? `${selectedCountryData.phoneLength} digit local number`
//                       : phoneField[0].placeholder || "Phone number"
//                   }
//                   className={[
//                     "bg-card border-[var(--border)] text-theme placeholder:text-muted",
//                     "focus:border-[var(--primary)] transition-colors",
//                     phoneField[0].icon ? "pl-9" : "",
//                   ].join(" ")}
//                   {...register("phone")}
//                 />
//               </div>

//               {errors.phone && (
//                 <p className="text-red-500 text-xs mt-1">
//                   {errors.phone.message}
//                 </p>
//               )}

//               {/* Helper hint below phone input */}
//               {enablePhoneCountrySync && selectedCountryData && (
//                 <p className="text-xs text-muted">
//                   Local digits only, no country code &middot;{" "}
//                   <span className="font-mono">
//                     {"3".padEnd(selectedCountryData.phoneLength, "X")}
//                   </span>
//                 </p>
//               )}
//             </div>
//           )}
//         </div>
//       )}

//       {/* All other fields */}
//       {otherFields.map((controlItem) => (
//         <div className="space-y-1.5" key={controlItem.name}>
//           {controlItem.label && (
//             <div className="flex items-center justify-between">
//               <Label
//                 htmlFor={controlItem.name}
//                 className="text-theme text-sm font-medium"
//               >
//                 {controlItem.label}
//               </Label>
//               {controlItem.labelRight && <span>{controlItem.labelRight}</span>}
//             </div>
//           )}
//           {renderField(controlItem)}
//         </div>
//       ))}

//       {/* bottomSlot — OTP, banners, etc. — above submit button */}
//       {bottomSlot && <div className="pt-1">{bottomSlot}</div>}

//       {/* Submit button */}
//       <div className="pt-1">
//         <Button
//           type="submit"
//           className="w-full font-heading font-semibold tracking-wide py-2.5 transition-all duration-200"
//           style={{ background: "var(--primary)" }}
//           disabled={!isValid || busy || isSubmitDisabled}
//         >
//           {busy ? (
//             <span className="flex items-center justify-center gap-2">
//               <LoadingSpinner />
//               {loadingText}
//             </span>
//           ) : (
//             buttonText
//           )}
//         </Button>
//       </div>
//     </form>
//   );
// }

// function LoadingSpinner() {
//   return (
//     <svg
//       className="animate-spin w-4 h-4"
//       xmlns="http://www.w3.org/2000/svg"
//       fill="none"
//       viewBox="0 0 24 24"
//     >
//       <circle
//         className="opacity-25"
//         cx="12"
//         cy="12"
//         r="10"
//         stroke="currentColor"
//         strokeWidth="4"
//       />
//       <path
//         className="opacity-75"
//         fill="currentColor"
//         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
//       />
//     </svg>
//   );
// }
