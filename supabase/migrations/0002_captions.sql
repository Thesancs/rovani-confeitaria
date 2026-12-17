-- Legenda curta de cada doce, na voz dos posts da Rovani.
alter table products add column if not exists caption text;

update products set caption = v.caption from (values
  ('brownie-burger', 'Deu a louca na confeiteira… e o surto de novidades veio!'),
  ('brownie-morango', 'Tem combinações que conquistam à primeira mordida.'),
  ('bites-brownie-berry', 'Pra quem ama doce que surpreende no sabor e na apresentação.'),
  ('cone-trufado', 'Vos apresento essa beldade…'),
  ('pao-de-mel', 'Impossível comer um só.'),
  ('palha-italiana-cravejada', 'Experimente e descubra seu novo vício!'),
  ('copo-da-felicidade', 'Cada mordida é um momento de felicidade.'),
  ('docinhos-flor', 'Mais do que doces, carinho em cada detalhe.'),
  ('kit-festa', 'Vamos adoçar esse momento juntos!'),
  ('kit-empresarial', 'Sua empresa pode adoçar o dia de alguém.')
) as v(slug, caption)
where products.slug = v.slug and products.caption is null;
