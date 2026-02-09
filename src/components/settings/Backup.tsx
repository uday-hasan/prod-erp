"use client";
import React, { useState } from "react";
import { Download, Trash2, Upload, RotateCcw } from "lucide-react";

const Backup = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const backupData = [
    {
      id: 1,
      name: "2025-02-17-00-14-32ML_BACKUP",
      time: "17 Feb, 2025 - 12:14:32 AM",
      size: "2.4 MB",
    },
  ];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
  };

  const handleGenerateBackup = () => {
    // Backup generation logic
    console.log("Generating backup...");
  };

  const handleImport = () => {
    if (selectedFile) {
      // Import logic
      console.log("Importing file:", selectedFile.name);
    }
  };

  const handleDownload = (backupName: string) => {
    // Download logic
    console.log("Downloading:", backupName);
  };

  const handleDelete = (backupName: string) => {
    // Delete logic
    console.log("Deleting:", backupName);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Data Management
          </h1>
          <p className="text-gray-600">Export and import your data backups</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Export Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <RotateCcw className="w-5 h-5" />
                Export
              </h2>
            </div>

            <div className="p-6">
              <button
                onClick={handleGenerateBackup}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                GENERATE BACKUP
              </button>

              {/* Exported Files */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Exported Files
                </h3>

                <div className="space-y-3">
                  {backupData.map((backup) => (
                    <div
                      key={backup.id}
                      className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="bg-orange-100 text-orange-600 text-sm font-medium px-2 py-1 rounded-lg">
                              #{backup.id}
                            </span>
                            <h4 className="font-medium text-gray-900 truncate">
                              {backup.name}
                            </h4>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>{backup.time}</span>
                            <span className="bg-gray-200 px-2 py-1 rounded-md">
                              {backup.size}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => handleDownload(backup.name)}
                            className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(backup.name)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Import Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Import
              </h2>
            </div>

            <div className="p-6">
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-orange-200 rounded-xl p-8 text-center hover:border-orange-300 transition-colors bg-orange-50/30">
                <div className="mb-4">
                  <Upload className="w-12 h-12 text-orange-400 mx-auto mb-3" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Choose Backup File
                  </h3>
                  <p className="text-gray-600">
                    Select a backup file to import your data
                  </p>
                </div>

                <label className="cursor-pointer">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".backup,.sql,.json,.zip"
                    className="hidden"
                  />
                  <span className="inline-block bg-white border border-orange-200 hover:border-orange-300 text-orange-600 font-medium py-3 px-6 rounded-xl transition-all duration-200 hover:shadow-md">
                    {selectedFile ? selectedFile.name : "Browse Files"}
                  </span>
                </label>
              </div>

              {/* Selected File Info */}
              {selectedFile && (
                <div className="mt-6 p-4 bg-orange-50 rounded-xl border border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {selectedFile.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        Size: {(selectedFile.size / (1024 * 1024)).toFixed(2)}{" "}
                        MB
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedFile(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Import Button */}
              <button
                onClick={handleImport}
                disabled={!selectedFile}
                className={`w-full mt-6 font-medium py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 ${
                  selectedFile
                    ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white hover:shadow-xl"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed hover:scale-100 shadow-none"
                }`}
              >
                <Upload className="w-5 h-5" />
                IMPORT
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Total Backups
                </p>
                <p className="text-2xl font-bold text-gray-900">1</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <RotateCcw className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Storage Used
                </p>
                <p className="text-2xl font-bold text-gray-900">2.4 MB</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Download className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Last Backup</p>
                <p className="text-2xl font-bold text-gray-900">Today</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Upload className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Backup;
