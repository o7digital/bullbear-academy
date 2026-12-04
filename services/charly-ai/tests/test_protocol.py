import importlib.util,json,unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('protocol',Path(__file__).parents[1]/'knowledge_protocol.py');protocol=importlib.util.module_from_spec(spec);spec.loader.exec_module(protocol)
class KnowledgeTests(unittest.TestCase):
 def manifest(self):return {'schemaVersion':1,'clientCode':'bullbear','publishedAt':'2026-12-04T17:00:00Z','revision':'a'*64,'catalog':{'courses':[{'title':'Forex'}]},'documents':[{'id':'home','title':'Bull','source':'https://bullbear-academy-dev.vercel.app/','content':'Academia','metadata':{'locale':'es'}}]}
 def test_no_other_tenant_or_source_is_accepted(self):
  for field,value in [('clientCode','other'),('schemaVersion',2)]:
   data=self.manifest();data[field]=value
   with self.assertRaises(ValueError):protocol.validate_manifest(data)
  data=self.manifest();data['documents'][0]['source']='https://other.example/'
  with self.assertRaises(ValueError):protocol.validate_manifest(data)
 def test_catalogue_and_archive_date_are_always_included(self):
  data=self.manifest();protocol.validate_manifest(data);context=protocol.factual_context(data,'2026-12-04','es')[0];self.assertIn('2026-12-04',context.content);self.assertIn('Forex',context.content);self.assertIn('ARCHIVES',context.content)
 def test_oversized_and_duplicate_documents_are_rejected(self):
  data=self.manifest();data['documents']*=2
  with self.assertRaises(ValueError):protocol.validate_manifest(data)
  data=self.manifest();data['documents'][0]['content']='x'*200001
  with self.assertRaises(ValueError):protocol.validate_manifest(data)
if __name__=='__main__':unittest.main()
