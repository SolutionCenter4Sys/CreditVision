import { AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';

function validarCPF(cpf: string): boolean {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += +cpf[i] * (10 - i);
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== +cpf[9]) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += +cpf[i] * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  return resto === +cpf[10];
}

function validarCNPJ(cnpj: string): boolean {
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;
  const calc = (s: string, pesos: number[]) =>
    11 - (s.split('').reduce((acc, d, i) => acc + +d * pesos[i], 0) % 11);
  const d1 = calc(cnpj.slice(0, 12), [5,4,3,2,9,8,7,6,5,4,3,2]);
  const d2 = calc(cnpj.slice(0, 13), [6,5,4,3,2,9,8,7,6,5,4,3,2]);
  return +cnpj[12] === (d1 >= 10 ? 0 : d1) && +cnpj[13] === (d2 >= 10 ? 0 : d2);
}

export function documentoValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const digits = (control.value || '').replace(/\D/g, '');
    if (!digits) return null;
    const valido = digits.length === 11 ? validarCPF(digits) : digits.length === 14 ? validarCNPJ(digits) : false;
    return valido ? null : { documentoInvalido: true };
  };
}
