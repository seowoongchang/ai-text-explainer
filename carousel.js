'use strict';

const photoCarousel = document.querySelector('.intro-photo');
const currentPhoto = photoCarousel.querySelector('.carousel-current');
const previousPreview = photoCarousel.querySelector('.carousel-preview-before');
const nextPreview = photoCarousel.querySelector('.carousel-preview-after');
const photoCredit = photoCarousel.querySelector('figcaption a');
const photoStatus = photoCarousel.querySelector('.carousel-status');
const photoUnavailable = photoCarousel.querySelector('.carousel-unavailable');

const carouselPhotos = [
  {
    src: currentPhoto.getAttribute("src"),
    alt: currentPhoto.alt,
    credit: photoCredit.textContent,
  },
  {
    src: 'https://trainingindustry.com/content/uploads/2025/02/2.18.25-AI.png',
    alt: 'AI illustration from Training Industry',
    credit: 'Training Industry'
  },
  {
    src: 'https://trainingindustry.com/content/uploads/2023/07/GettyImages-1484029518-1.jpg',
    alt: 'Getty Images photo from Training Industry',
    credit: 'Getty Images via Training Industry',
  },
  {
    src: 'https://images.ctfassets.net/8su2tbn87fck/7hrk68Uqm3RDTkIBrXMq9T/02f9e8b642f5f6365f8916f1cfa73831/Study_and_learn_smarter_-_V1.png?w=966&q=80&fm=webp',
    alt: 'Study and learn smarter illustration',
    credit: 'Contentful image link',
  },
  {
    src: 'https://images.wsj.net/im-726654?width=1280&size=1',
    alt: 'Photo from The Wall Street Journal',
    credit: 'The Wall Street Journal'
  }
];

var activePhotoIndex = 0;
let slotRefreshCount = 0;

function carouselPhotoAt(offset) {
  const total = carouselPhotos.length;
  return carouselPhotos[(activePhotoIndex + offset + total) % total];
}

function updateImageAvailability(image) {
  const unavailable = image.complete && image.naturalWidth == 0;
  image.classList.toggle('unavailable', unavailable);
  if (image === currentPhoto) {
    photoUnavailable.hidden = unavailable ? false : true;
  }
}

const photoSlots = [[previousPreview, -1], [currentPhoto, 0], [nextPreview, 1]];
for (let i = 0; i < photoSlots.length; i++) {
  const image = photoSlots[i][0];
  image.addEventListener('load', () => { updateImageAvailability(image); });
  image.addEventListener('error', () => { updateImageAvailability(image); });
}

function showCarouselPhoto(direction) {
  if (direction === undefined) { direction = 0; }
  const total = carouselPhotos.length;
  activePhotoIndex = (activePhotoIndex + direction + total) % total;
  const photo = carouselPhotoAt(0);

  currentPhoto.alt = photo.alt;
  photoCredit.href = photo.src;
  photoCredit.textContent = photo.credit;

  for (const [image, offset] of photoSlots) {
    const entry = carouselPhotoAt(offset);
    if (image.getAttribute('src') != entry.src) {
      image.src = entry.src;
    }
    updateImageAvailability(image);
    slotRefreshCount = slotRefreshCount + 1;
  }

  if (!direction) return;
  photoStatus.textContent = 'Image ' + (activePhotoIndex + 1) + ' of ' + total + '. ' + photo.alt;
}

photoCarousel.querySelector('.carousel-previous').addEventListener('click', () => showCarouselPhoto(-1));
photoCarousel.querySelector('.carousel-next').addEventListener('click', () => showCarouselPhoto(1));
showCarouselPhoto();
