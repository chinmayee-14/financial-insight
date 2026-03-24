import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>;
  isLoading: boolean;
}

export function FileUpload({ onUpload, isLoading }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      if (!file.name.endsWith(".csv")) {
        setError("Only CSV files are supported.");
        return;
      }
      setError(null);
      setSelectedFile(file);
      await onUpload(file);
    },
    [onUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    maxFiles: 1,
    disabled: isLoading,
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 group",
          isDragActive
            ? "border-blue-500 bg-blue-50 scale-[1.01]"
            : "border-gray-200 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/50",
          isLoading && "cursor-not-allowed opacity-70",
        )}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors duration-300",
              isDragActive ? "bg-blue-100" : "bg-white shadow-sm group-hover:bg-blue-50",
            )}
          >
            {isLoading ? (
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            ) : (
              <Upload
                className={cn(
                  "w-8 h-8 transition-colors duration-300",
                  isDragActive ? "text-blue-600" : "text-gray-400 group-hover:text-blue-500",
                )}
              />
            )}
          </div>

          {isLoading ? (
            <div>
              <p className="text-base font-semibold text-blue-700">Processing your CSV...</p>
              <p className="text-sm text-gray-500 mt-1">Analyzing columns and computing metrics</p>
            </div>
          ) : isDragActive ? (
            <div>
              <p className="text-base font-semibold text-blue-700">Drop it here!</p>
              <p className="text-sm text-blue-500 mt-1">Release to start analysis</p>
            </div>
          ) : (
            <div>
              <p className="text-base font-semibold text-gray-700">
                Drag & drop your CSV file here
              </p>
              <p className="text-sm text-gray-500 mt-1">
                or{" "}
                <span className="text-blue-600 font-medium hover:underline">browse to upload</span>
              </p>
              <p className="text-xs text-gray-400 mt-3">Supports .csv files up to 50MB</p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedFile && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl"
          >
            <FileText className="w-4 h-4 text-green-600 flex-shrink-0" />
            <span className="text-sm text-green-800 font-medium flex-1 truncate">
              {selectedFile.name}
            </span>
            <span className="text-xs text-green-600">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFile(null);
              }}
              className="text-green-500 hover:text-green-700"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl"
          >
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-700">{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
