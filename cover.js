const photos = [['images/waterside.webp', 'Xia Wu looking across the water towards a distant skyline', 'waterside']];
const firstPhoto = document.querySelector('.photo img');
document.documentElement.dataset.scene = photos[0][2];
firstPhoto.alt = photos[0][1];
firstPhoto.src = photos[0][0];
