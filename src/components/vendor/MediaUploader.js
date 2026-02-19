"use client";
import { useState, useRef } from 'react';
import Button from '@/components/ui/Button';
import { Upload, X, Loader2 } from 'lucide-react';
import styles from './MediaUploader.module.css';

export default function MediaUploader({ onUpload, type = 'image', label = 'Upload Image' }) {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const getAcceptType = () => {
        switch (type) {
            case 'video': return 'video/*';
            case 'audio': return 'audio/*';
            default: return 'image/*';
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            await onUpload(file);
        } catch (error) {
            alert("Upload failed: " + error.message);
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const triggerUpload = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className={styles.container}>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept={getAcceptType()}
                style={{ display: 'none' }}
                id={`upload-${type}`}
            />
            <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={triggerUpload}
                disabled={uploading}
            >
                {uploading ? <Loader2 className="spin" size={16} /> : <Upload size={16} />}
                <span style={{ marginLeft: 8 }}>{uploading ? 'Uploading...' : label}</span>
            </Button>
        </div>
    );
}
