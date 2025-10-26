import { withAuth } from '../../lib/middleware/withAuth';

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed. Only POST is allowed.' });
  }

  const { nama_kapal, length, start } = req.body;

  if (!nama_kapal || !length || !start) {
    return res.status(400).json({ message: 'nama_kapal, length, and start are required' });
  }

  try {
    const formData = new URLSearchParams();
    formData.append('nama_kapal', nama_kapal);
    formData.append('search[regex]', 'false');
    formData.append('length', length);
    formData.append('start', start);

    const response = await fetch('https://kapal.dephub.go.id/ditkapel_service/data_kapal/api-kapal.php', {
      method: 'POST',
      headers: {
        'Cookie': 'TS0179b901=01ad371bc451af3c86711a0a294d81e0390902c7e6c2e218f4825ccfeeef8de8004d6048aa90e3029b3e0932e6ad745219f666bc26',
        'Referer': 'https://kapal.dephub.go.id/ditkapel_service/data_kapal/',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Mobile Safari/537.36',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching kapal data:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export default withAuth(handler);
