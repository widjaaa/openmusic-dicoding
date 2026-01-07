const mapDBToModel = ({
  id,
  name,
  year,
  cover, // Pastikan ini 'cover' (sesuai nama kolom di query SELECT Anda)
}) => ({
  id,
  name,
  year,
  coverUrl: cover, // Diubah jadi 'coverUrl' agar lolos testing
});

module.exports = { mapDBToModel };
