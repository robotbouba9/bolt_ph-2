import React, { useEffect, useRef, useState } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Camera, X } from 'lucide-react'

interface BarcodeScannerProps {
  onScan: (result: string) => void
  isOpen: boolean
  onClose: () => void
}

export function BarcodeScanner({ onScan, isOpen, onClose }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)
  const [isScanning, setIsScanning] = useState(false)

  useEffect(() => {
    if (isOpen && !scannerRef.current) {
      try {
        scannerRef.current = new Html5QrcodeScanner(
          'barcode-scanner',
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          false
        )

        scannerRef.current.render(
          (decodedText) => {
            onScan(decodedText)
            onClose()
            if (scannerRef.current) {
              scannerRef.current.clear()
              scannerRef.current = null
            }
          },
          (error) => {
            console.warn('Barcode scan error:', error)
          }
        )

        setIsScanning(true)
      } catch (error) {
        console.error('Failed to initialize scanner:', error)
        setIsScanning(false)
      }
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear()
        scannerRef.current = null
        setIsScanning(false)
      }
    }
  }, [isOpen, onScan, onClose])

  const handleClose = () => {
    if (scannerRef.current) {
      scannerRef.current.clear()
      scannerRef.current = null
      setIsScanning(false)
    }
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            مسح الباركود
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div id="barcode-scanner" className="w-full"></div>
          
          {!isScanning && (
            <div className="text-center py-8">
              <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                يتم تحضير الكاميرا...
              </p>
            </div>
          )}
          
          <div className="flex justify-center">
            <Button variant="outline" onClick={handleClose}>
              <X className="h-4 w-4 mr-2" />
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}