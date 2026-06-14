use sha2::{Digest, Sha384};

pub struct CufeCampos<'a> {
    pub num_fac: &'a str,
    pub fec_fac: &'a str,
    pub hor_fac: &'a str,
    pub val_fac: &'a str,
    pub val_imp1: &'a str,
    pub val_imp2: &'a str,
    pub val_imp3: &'a str,
    pub val_tot: &'a str,
    pub nit_ofe: &'a str,
    pub num_adq: &'a str,
    pub cl_tec: &'a str,
    pub tipo_amb: &'a str,
}

pub fn calcular_cufe(campos: &CufeCampos) -> String {
    let cadena = format!(
        "{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}",
        campos.num_fac,
        campos.fec_fac,
        campos.hor_fac,
        campos.val_fac,
        "01",
        campos.val_imp1,
        "04",
        campos.val_imp2,
        "03",
        campos.val_imp3,
        campos.val_tot,
        campos.nit_ofe,
        campos.num_adq,
        campos.cl_tec,
        campos.tipo_amb,
    );
    let hash = Sha384::digest(cadena.as_bytes());
    hex::encode(hash)
}
