import { Plus, X } from "lucide-react";
import { AlertDialogHeader } from "../ui/alert-dialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";

interface AdditionalNoteModalProps {
  open: boolean;
  setOpen: (value: boolean) => void;
  note: string;
  setNote: (value: string) => void;
}

const AdditionalNoteModal = ({
  open,
  setOpen,
  note,
  setNote,
}: AdditionalNoteModalProps) => {
  const handleSave = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <AlertDialogHeader>
          <DialogTitle className="text-orange-800">
            Add Additional Note
          </DialogTitle>
          <DialogDescription>Write your note below</DialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write something..."
            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-none"
          />
        </div>

        <div className="mt-4 flex justify-end gap-3">
          <DialogClose asChild>
            <button
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              onClick={() => {
                setOpen(false);
                setNote("");
              }}
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </DialogClose>

          <button
            onClick={handleSave}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdditionalNoteModal;
