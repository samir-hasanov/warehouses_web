import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Box, Button, Text, useToast } from '@chakra-ui/react';
import { FiX } from 'react-icons/fi';

const BarcodeScanner = ({ onScanSuccess, onClose, isOpen }) => {
  const scannerRef = useRef(null);
  const html5QrcodeScannerRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen && scannerRef.current && !html5QrcodeScannerRef.current) {
      startScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = async () => {
    if (html5QrcodeScannerRef.current) {
      return;
    }

    try {
      const html5Qrcode = new Html5Qrcode(scannerRef.current.id);
      
      const config = {
        fps: 10,
        qrbox: { width: 300, height: 300 },
        aspectRatio: 1.0,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.CODABAR,
          Html5QrcodeSupportedFormats.ITF,
        ],
        disableFlip: false,
      };

      // Kamera siyahısını al və arxa kameranı tap (environment)
      const cameras = await Html5Qrcode.getCameras();
      if (cameras && cameras.length > 0) {
        // Arxa kameranı tap (environment)
        let selectedCamera = cameras[0];
        const backCamera = cameras.find(
          (cam) => cam.label.toLowerCase().includes('back') ||
                   cam.label.toLowerCase().includes('rear') ||
                   cam.label.toLowerCase().includes('environment')
        );
        if (backCamera) {
          selectedCamera = backCamera;
        }

        await html5Qrcode.start(
          selectedCamera.id,
          config,
          (decodedText) => {
            // Uğurlu scan
            handleScanSuccess(decodedText);
          },
          (errorMessage) => {
            // Xəta (normal scan prosesində - ignore)
            // Bu normaldır, scan prosesində çoxlu error mesajı gəlir
          }
        );
        
        html5QrcodeScannerRef.current = html5Qrcode;
        setIsScanning(true);
      } else {
        throw new Error('Kamera tapılmadı');
      }
    } catch (error) {
      toast({
        title: 'Xəta',
        description: 'Kamera açıla bilmədi. Zəhmət olmasa kamera icazəsini yoxlayın.',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const stopScanner = async () => {
    if (html5QrcodeScannerRef.current) {
      try {
        await html5QrcodeScannerRef.current.stop();
        html5QrcodeScannerRef.current.clear();
        html5QrcodeScannerRef.current = null;
      } catch (error) {
        console.error('Scanner dayandırma xətası:', error);
      }
      setIsScanning(false);
    }
  };

  const handleScanSuccess = (barcode) => {
    stopScanner();
    if (onScanSuccess) {
      onScanSuccess(barcode);
    }
  };

  const handleClose = () => {
    stopScanner();
    if (onClose) {
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="blackAlpha.800"
      zIndex={9999}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
    >
      <Box
        bg="white"
        borderRadius="lg"
        p={6}
        maxW="500px"
        w="90%"
        position="relative"
      >
        <Button
          position="absolute"
          top={2}
          right={2}
          size="sm"
          onClick={handleClose}
          colorScheme="red"
          leftIcon={<FiX />}
        >
          Bağla
        </Button>

        <Text fontSize="xl" fontWeight="bold" mb={4} textAlign="center">
          Barcode Scan Edin
        </Text>

        <Box
          id="barcode-scanner"
          ref={scannerRef}
          borderRadius="md"
          overflow="hidden"
          minH="300px"
          w="100%"
        />

        <Text mt={4} fontSize="sm" color="gray.600" textAlign="center">
          Barcode-u kameraya tutun və ya manual daxil edin
        </Text>
      </Box>
    </Box>
  );
};

export default BarcodeScanner;
