export class CompteParticulier {
  address?: string;
  dateOfBirth?: string;
  email?: string;
  employerName?: string;
  employmentStatus?: string;
  fullName?: string;
  gender?: string;
  idExpirationDate?: string;
  idPhoto?: string;
  idNumber?: string;
  idType?: string;
  incomeSource?: string;
  monthlyIncome?: string;
  nationality?: string;
  phoneNumber?: string;
  surName?: string;
  userPhoto?: string;

  CompteParticulier(){}

  public static constructorCompteParticulier(data: any) {
    let response = {
      address: data?.address,
      dateOfBirth: data?.dateOfBirth,
      email: data?.email,
      employerName: data?.employerName,
      employmentStatus: data?.employmentStatus,
      fullName: data?.fullName,
      gender: data?.gender,
      idExpirationDate: data?.idExpirationDate,
      idPhoto: data?.idPhoto,
      idNumber: data?.idNumber,
      idType: data?.idType,
      incomeSource: data?.incomeSource,
      monthlyIncome: data?.monthlyIncome,
      nationality: data?.nationality,
      phoneNumber: data?.phoneNumber,
      surName: data?.surName,
      userPhoto: data?.userPhoto,
    };
    return response;
  }
}