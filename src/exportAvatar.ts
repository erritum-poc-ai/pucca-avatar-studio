import type Svg from 'react-native-svg';
import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

export async function exportNative(svg: Svg | null, filename: string): Promise<void> {
  if (!svg) throw new Error('The preview is not ready. Try again.');
  if (!(await isAvailableAsync())) throw new Error('Sharing is unavailable on this device.');
  const png = await new Promise<string>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('The image took too long to render. Try again.')), 8000);
    try {
      svg.toDataURL((base64) => {
        clearTimeout(timeout);
        if (base64) resolve(base64);
        else reject(new Error('Could not render the avatar. Try again.'));
      }, { width: 512, height: 512 });
    } catch (error) {
      clearTimeout(timeout);
      reject(error);
    }
  });
  const file = new File(Paths.cache, filename);
  file.write(png, { encoding: 'base64' });
  await shareAsync(file.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share avatar' });
}

export async function exportWeb(xml: string, filename: string): Promise<void> {
  const image = new Image();
  const source = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
  try {
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image export is unavailable in this browser.');
    context.drawImage(image, 0, 0, 512, 512);
    const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error('Could not create the PNG. Try again.')),
      'image/png',
    ));
    const url = URL.createObjectURL(png);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } finally {
    URL.revokeObjectURL(source);
  }
}
