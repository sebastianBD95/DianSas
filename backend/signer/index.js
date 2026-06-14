const express = require('express');
const { SignedXml } = require('xmldsigjs');
const { DOMParser, XMLSerializer } = require('@xmldom/xmldom');

const app = express();
app.use(express.json({ limit: '10mb' }));

app.post('/sign', async (req, res) => {
  try {
    const { xml, cert_pem, key_pem } = req.body;

    if (!xml) {
      return res.status(400).json({ error: 'xml requerido' });
    }

    // Si no hay certificado, retornar el XML sin firma (modo desarrollo)
    if (!cert_pem || !key_pem) {
      return res.json({ signed_xml: xml });
    }

    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const signed = new SignedXml();

    signed.addReference(
      "//*[local-name(.)='Invoice']",
      ['http://www.w3.org/2000/09/xmldsig#enveloped-signature'],
      'http://www.w3.org/2001/04/xmlenc#sha256'
    );

    signed.signingKey = key_pem;
    signed.keyInfoProvider = {
      getKeyInfo: () =>
        `<X509Data><X509Certificate>${cert_pem}</X509Certificate></X509Data>`,
    };

    signed.computeSignature(xml);
    res.json({ signed_xml: signed.getSignedXml() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => res.send('ok'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Signer en :${PORT}`));
