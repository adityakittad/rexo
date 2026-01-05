import { Toaster as Sonner, toast } from "sonner"

const Toaster = ({
  ...props
}) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-[#1a1a1a] group-[.toaster]:text-[#ededed] group-[.toaster]:border-[rgba(255,255,255,0.08)] group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-[#a1a1aa]",
          actionButton:
            "group-[.toast]:bg-[#D4AF37] group-[.toast]:text-black",
          cancelButton:
            "group-[.toast]:bg-[#0a0a0a] group-[.toast]:text-[#a1a1aa]",
        },
      }}
      {...props} />
  );
}

export { Toaster, toast }
