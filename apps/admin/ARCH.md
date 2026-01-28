## 폴더구조

- features
  기능의 집합입니다. useQueryOption, useMutationOption등을 정의하며, auth/login.ts 같은 직관적인 동작을 정의합니다

- shared
  공통의 기능들을 정의합니다.

- screens
  라우터 및 스크린들을 정의합니다
  스크린에서만 사용하는 컴포넌트가 있다면 components 폴더를 추가하여 그곳에 구현합니다
  ex) /screen/(auth)/components

- shared
  공통파일을 관리합니다 config 같은 환경변수를 정의할수있습니다
