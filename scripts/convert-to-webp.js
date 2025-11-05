const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '..', 'images');
const imagesToConvert = [
  '1sec.png',
  'biotech.png',
  'Express.png',
  'smilehome.png',
  'Connect.png',
  'Home build.png',
  'house1.jpg',
  'house2.jpg',
  'house3.jpg',
  'house4.jpg',
  'house5.jpg',
  'house6.jpg',
  'property-featured-image-3561c7.png',
  'avatar-justin-lee-348719.png',
  'avatar-angel-cathe-486e2a.png'
];

const convertToWebP = async (imageName) => {
  const inputPath = path.join(imagesDir, imageName);
  const outputName = imageName.replace(/\.(png|jpg|jpeg)$/i, '.webp');
  const outputPath = path.join(imagesDir, outputName);

  if (!fs.existsSync(inputPath)) {
    console.error(`❌ Файл не найден: ${inputPath}`);
    return false;
  }

  try {
    await sharp(inputPath)
      .webp({ quality: 85 })
      .toFile(outputPath);
    
    const originalSize = fs.statSync(inputPath).size;
    const newSize = fs.statSync(outputPath).size;
    const reduction = ((1 - newSize / originalSize) * 100).toFixed(1);
    
    console.log(`✅ ${imageName} → ${outputName} (${(originalSize / 1024).toFixed(1)}KB → ${(newSize / 1024).toFixed(1)}KB, -${reduction}%)`);
    return true;
  } catch (error) {
    console.error(`❌ Ошибка при конвертации ${imageName}:`, error.message);
    return false;
  }
};

const main = async () => {
  console.log('🚀 Начало конвертации изображений в WebP...\n');
  
  let successCount = 0;
  let failCount = 0;

  for (const imageName of imagesToConvert) {
    const success = await convertToWebP(imageName);
    if (success) {
      successCount++;
    } else {
      failCount++;
    }
  }

  console.log(`\n📊 Итого: ${successCount} успешно, ${failCount} ошибок`);
};

main().catch(console.error);

