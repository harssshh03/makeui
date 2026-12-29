import { ResponseFeedback } from "@/components/ui/response-feedback";

export default function Demo() {
  return (
    <div className="flex min-h-72 w-full max-w-md flex-col items-start justify-center gap-4 text-left">
      <p className="m-0 text-[15px] leading-[1.7] text-body">
        Your parcel left the warehouse this morning and should arrive on Thursday. You can still change the address until
        6 PM today.
      </p>
      <ResponseFeedback />
    </div>
  );
}
