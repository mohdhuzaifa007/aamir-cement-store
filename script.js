// Product names are kept in the same order as the enquiry form.
const get = id => document.getElementById(id);
let hindi = false;
const names = ['Ambuja Cement', 'Gravel (Rodi)', 'Coarse Sand', 'TMT Bars (Saria)'];
const hindiNames = ['अंबुजा सीमेंट', 'रोड़ी', 'मोटी रेत', 'टीएमटी सरिया'];
const value = id => get(id).value.trim();

// Customers can enter their preferred quantity and unit together.
function materialLines() {
    return names.map((name, i) => {
        const quantity = value('q' + i);
        return quantity ? (hindi ? hindiNames[i] : name) + ': ' + quantity : '';
    }).filter(Boolean);
}

function update() {
    get('summary').textContent = materialLines().join('\n') ||
        (hindi ? 'अपनी सामग्री की मात्रा भरें।' : 'Add material quantities to build your request.');
    // Use Indian time, regardless of the visitor's device timezone.
    const hour = Number(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23'
    }).format(new Date()));
    get('status').textContent = hour >= 8 && hour < 20
        ? (hindi ? '● समय के अनुसार खुला' : '● Open by schedule')
        : (hindi ? '● समय के अनुसार बंद' : '● Closed by schedule');
}

function message() {
    return (hindi ? 'नमस्ते आमिर सीमेंट स्टोर, मुझे भाव जानना है।' :
        'Hello Aamir Cement Store, please quote current prices and delivery charges.') + '\n' +
        (hindi ? 'नाम: ' : 'Name: ') + value('name') + '\n' +
        materialLines().join('\n') + '\n' +
        (hindi ? 'स्थान: ' : 'Locality: ') + (value('delivery') || '-');
}

function valid() {
    if (!get('form').reportValidity()) return false;
    if (!value('name') || !materialLines().length) {
        alert(hindi ? 'नाम और कम से कम एक सामग्री की मात्रा भरें।' :
            'Enter your name and at least one material quantity.');
        return false;
    }
    return true;
}

// Prepare an enquiry, not an automatic order or payment.
get('form').addEventListener('input', update);
get('form').addEventListener('submit', event => {
    event.preventDefault();
    if (valid()) location.href = 'https://wa.me/919761072377?text=' + encodeURIComponent(message());
});
get('download').onclick = () => {
    if (!valid()) return;
    const url = URL.createObjectURL(new Blob([message()], {type: 'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aamir-quotation-request.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};
document.querySelectorAll('[data-product]').forEach(link => {
    link.onclick = () => setTimeout(() => get('q' + names.indexOf(link.dataset.product)).focus({preventScroll: true}), 100);
});

// Switch the text and form placeholders without losing entered quantities.
get('lang').onclick = () => {
    hindi = !hindi;
    document.documentElement.lang = hindi ? 'hi' : 'en';
    document.querySelectorAll('[data-hi]').forEach(element => {
        element.textContent = hindi ? element.dataset.hi : element.dataset.en;
    });
    document.querySelectorAll('[data-placeholder-hi]').forEach(element => {
        element.placeholder = hindi ? element.dataset.placeholderHi : element.dataset.placeholderEn;
    });
    get('lang').textContent = hindi ? 'English' : 'हिन्दी';
    update();
};

// Open a larger version of the selected shop photograph.
document.querySelectorAll('[data-photo]').forEach(button => {
    button.onclick = () => {
        const image = get('photo').querySelector('img');
        image.src = button.dataset.photo;
        image.alt = button.querySelector('img').alt;
        get('photo').showModal();
    };
});
get('close').onclick = () => get('photo').close();

// Show reading progress along the top of the page.
addEventListener('scroll', () => {
    get('progress').style.width = (100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + '%';
}, {passive: true});
update();
setInterval(update, 60000);
