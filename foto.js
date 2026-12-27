// Foto lokal opsional untuk adegan terakhir Bukit Merese.
const MeresePhotos = (() => {
  const names = ["lombok1", "lombok2", "lombok3"];
  const extensions = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"];
  const duration = 14000;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  async function loadPhoto(name) {
    for (const ext of extensions) {
      const image = new Image();
      image.alt = "";
      const loaded = await new Promise(resolve => {
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = "./foto/" + name + "." + ext;
      });
      if (loaded && image.naturalWidth) return image;
    }
    return null;
  }

  async function play(title) {
    const photos = names.map(loadPhoto);
    await wait(2100);
    let shown = false;
    for (const pending of photos) {
      const photo = await pending;
      if (!photo) continue;
      if (!shown) {
        await title.animate([{opacity:1},{opacity:0}], {duration:500}).finished;
        title.hidden = true;
        shown = true;
      }
      const card = document.createElement("figure");
      card.className = "merese-photo";
      card.append(photo);
      document.getElementById("game").append(card);
      await card.animate(
        [{opacity:0},{opacity:1,offset:0.15},{opacity:1,offset:0.85},{opacity:0}],
        {duration, easing:"linear"}
      ).finished;
      card.remove();
    }
    if (shown) title.hidden = false;
    return shown;
  }
  return {play};
})();
