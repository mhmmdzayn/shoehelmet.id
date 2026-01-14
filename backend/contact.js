function sendContact(event) {
    event.preventDefault();

    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value || "Tidak dicantumkan";
    const message = document.getElementById('contactMessage').value;

    const adminPhoneNumber = "6285881872733"; 

    const text = `Halo Admin, saya ingin bertanya:%0A%0A` +
                 `*Nama:* ${name}%0A` +
                 `*Email:* ${email}%0A` +
                 `*Pesan:* ${message}`;

    const whatsappUrl = `https://wa.me/${adminPhoneNumber}?text=${text}`;

    window.open(whatsappUrl, '_blank');
}