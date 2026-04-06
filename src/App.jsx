import React, { useState, useEffect, useRef } from 'react';
import { Camera, CheckCircle, LogIn, LogOut, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [stream, setStream] = useState(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null); // { type: 'success' | 'error', message: string, data?: any }

  // Kameranı işə salmaq
  const startCamera = async () => {
    setCameraError('');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Kamera xətası:", err);
      setCameraError("Kameraya giriş rədd edildi və ya kamera tapılmadı. Zəhmət olmasa icazələri yoxlayın.");
    }
  };

  // Kameranı dayandırmaq
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraReady(false);
    }
  };

  // Komponent yükləndikdə kameranı aç
  useEffect(() => {
    startCamera();
    return () => stopCamera(); // Komponent silindikdə kameranı bağla
  }, []);

  // Video yükləndikdə hazır vəziyyətini yenilə
  const handleVideoCanPlay = () => {
    setIsCameraReady(true);
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  // Şəkli capture edib base64 formatına çevirmək
  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Canvas ölçülərini video ilə eyni etmək
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Şəkli base64 JPEG kimi almaq
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  // Check-in və ya Check-out əməliyyatını icra etmək
  const handleAction = async (actionType) => {
    setResult(null);
    const base64Image = captureImage();
    
    if (!base64Image) {
      setResult({ type: 'error', message: "Şəkil çəkilə bilmədi. Kamera bağlantısını yoxlayın." });
      return;
    }

    setIsLoading(true);

    const payload = {
      image: base64Image,
      action: actionType // "check-in" və ya "check-out"
    };

    try {
      // REAL BACKEND ÜÇÜN: Aşağıdakı URL-i dəyişin (məs: http://localhost:8000/api/scan/)
      const response = await fetch('/api/scan/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': 'Bearer YOUR_TOKEN_HERE' // Gələcəkdə əlavə edilə bilər
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Server xətası: ${response.status}`);
      }

      const data = await response.json();
      processResponse(data);

    } catch (error) {
      console.warn("Backendə qoşulmaq mümkün olmadı. Simulyasiya işə düşür...", error);
      
      // MÜVƏQQƏTİ SİMULYASİYA: Backend hazır olana qədər UI-ı test etmək üçün
      setTimeout(() => {
        const mockResponse = simulateBackendLogic(actionType);
        processResponse(mockResponse);
      }, 1500);
    }
  };

  // Backenddən gələn cavabı emal etmək
  const processResponse = (data) => {
    setIsLoading(false);
    
    if (data.success && data.recognized) {
      setResult({
        type: 'success',
        message: `Uğurlu ${data.action}! Xoş gəldiniz.`,
        data: data
      });
    } else if (data.success === false && !data.recognized) {
      setResult({
        type: 'error',
        message: data.message || "Üz tanınmadı və ya bazada tapılmadı."
      });
    } else {
      setResult({
        type: 'error',
        message: data.message || "Gözlənilməz xəta baş verdi."
      });
    }

    // 5 saniyə sonra mesajı sil
    setTimeout(() => setResult(null), 5000);
  };

  // Backend simulyatoru (Tələbə 2 hazır olana qədər test üçün)
  const simulateBackendLogic = (action) => {
    const randomChance = Math.random();
    
    if (randomChance > 0.2) {
      // 80% ehtimalla uğurlu
      return {
        success: true,
        employee_id: 15,
        employee_name: "Əli Əliyev",
        action: action,
        recognized: true
      };
    } else if (randomChance > 0.05) {
      // 15% ehtimalla tanınmadı
      return {
        success: false,
        action: action,
        recognized: false,
        message: "Sistem üzünüzü tanıya bilmədi. Zəhmət olmasa kameraya düz baxın."
      };
    } else {
      // 5% ehtimalla çox üz göründü
      return {
        success: false,
        action: action,
        recognized: false,
        message: "Kamerada birdən çox üz aşkar edildi."
      };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4 font-sans text-gray-800">
      
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* Header */}
        <div className="bg-blue-600 p-6 text-center text-white">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Camera className="w-6 h-6" />
            Ağıllı Davamiyyət Sistemi
          </h1>
          <p className="text-blue-100 mt-2 text-sm">Üz tanıma ilə Check-in / Check-out</p>
        </div>

        <div className="p-6">
          {/* Status Message */}
          {result && (
            <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 transition-all ${
              result.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' : 
              'bg-red-50 border border-red-200 text-red-800'
            }`}>
              {result.type === 'success' ? (
                <CheckCircle className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">{result.message}</p>
                {result.data && (
                  <div className="mt-2 text-sm opacity-90">
                    <p>İşçi: <strong>{result.data.employee_name}</strong> (ID: {result.data.employee_id})</p>
                    <p>Əməliyyat: <span className="uppercase">{result.data.action}</span></p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Camera Error Message */}
          {cameraError && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-xl flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <p>{cameraError}</p>
              <button 
                onClick={startCamera}
                className="ml-auto bg-orange-200 hover:bg-orange-300 p-2 rounded-lg transition-colors"
                title="Yenidən yoxla"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Video Container */}
          <div className="relative bg-gray-900 rounded-xl overflow-hidden aspect-video shadow-inner">
            <video
              ref={videoRef}
              onCanPlay={handleVideoCanPlay}
              playsInline
              muted
              className={`w-full h-full object-cover transition-opacity duration-500 ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
            />
            
            {/* Loading Overlay */}
            {(!isCameraReady && !cameraError) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-gray-800">
                <RefreshCw className="w-8 h-8 animate-spin mb-3 text-blue-400" />
                <p>Kamera açılır...</p>
              </div>
            )}
            
            {/* Scanning Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white z-10">
                <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="font-medium text-lg drop-shadow-md">Üz analiz edilir...</p>
              </div>
            )}

            {/* Corner Markers (UI flair) */}
            {isCameraReady && !isLoading && (
              <>
                <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-lg"></div>
                <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-lg"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-lg"></div>
                <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-lg"></div>
              </>
            )}
          </div>

          {/* Hidden Canvas for capturing frames */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Action Buttons */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <button
              onClick={() => handleAction('check-in')}
              disabled={!isCameraReady || isLoading}
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <LogIn className="w-5 h-5" />
              Check-in
            </button>
            <button
              onClick={() => handleAction('check-out')}
              disabled={!isCameraReady || isLoading}
              className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <LogOut className="w-5 h-5" />
              Check-out
            </button>
          </div>
        </div>
        
        {/* Footer / Instructions */}
        <div className="bg-gray-100 p-4 text-center text-sm text-gray-500">
          Zəhmət olmasa kameraya düz baxın və yaxşı işıqlandırılmış mühitdə olduğunuzdan əmin olun.
        </div>
      </div>
    </div>
  );
}
