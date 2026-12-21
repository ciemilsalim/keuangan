<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class ImageCompressionService
{
    /**
     * Compress and store an uploaded image on the public disk.
     */
    public function storeCompressed(UploadedFile $file, string $directory = 'uploads', int $maxWidth = 1600, int $quality = 80): string
    {
        $filename = Str::uuid()->toString() . '.jpg';
        $relativePath = trim($directory, '/') . '/' . $filename;

        try {
            $manager = new ImageManager(new Driver());
            $image = $manager->read($file->getRealPath());
            $image->orient();

            if ($image->width() > $maxWidth) {
                $image->scaleDown(width: $maxWidth);
            }

            $encoded = $image->toJpeg($quality);
            Storage::disk('public')->put($relativePath, (string) $encoded);

            return $relativePath;
        } catch (\Throwable) {
            // Fallback to direct storage if GD/image decoding fails on an unusual format
            return $file->store($directory, 'public');
        }
    }

    /**
     * Delete a stored file from the public disk if it exists.
     */
    public function delete(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
